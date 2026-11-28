import {createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual} from "crypto";
import {promisify} from "util";
import {cookies} from "next/headers";
import pool, {initializeDatabase} from "@/lib/PostgreSQL";
import type {User} from "@/models/User";

const scrypt = promisify(scryptCallback);
const SESSION_COOKIE = "learnspace_session";
const SESSION_LIFETIME_SECONDS = 60 * 60 * 24 * 7;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value && process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET must be configured.");
  return value ?? "local-development-secret";
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  const storedKey = Buffer.from(key, "hex");
  return storedKey.length === derivedKey.length && timingSafeEqual(storedKey, derivedKey);
}

function signSession(userId: number, expiresAt: number) {
  const payload = `${userId}.${expiresAt}`;
  const signature = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function readSession(value: string) {
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [userIdText, expiresText, signature] = parts;
  const userId = Number(userIdText);
  const expiresAt = Number(expiresText);
  if (!Number.isInteger(userId) || !Number.isFinite(expiresAt) || expiresAt < Date.now()) return null;
  const expected = createHmac("sha256", secret()).update(`${userId}.${expiresAt}`).digest("base64url");
  if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  return userId;
}

export async function createSession(userId: number) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, signSession(userId, Date.now() + SESSION_LIFETIME_SECONDS * 1000), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: SESSION_LIFETIME_SECONDS,
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<User | null> {
  await initializeDatabase();
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  const userId = value ? readSession(value) : null;
  if (!userId) return null;
  const result = await pool.query<User>("SELECT id, name, email FROM users WHERE id = $1", [userId]);
  return result.rows[0] ?? null;
}
