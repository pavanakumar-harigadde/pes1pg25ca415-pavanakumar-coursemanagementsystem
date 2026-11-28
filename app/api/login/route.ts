import {NextResponse} from "next/server";
import pool, {initializeDatabase} from "@/lib/PostgreSQL";
import {createSession, verifyPassword} from "@/lib/auth";
import type {UserRow} from "@/models/User";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const {email, password} = body && typeof body === "object" ? body as Record<string, unknown> : {};
    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return NextResponse.json({error: "Email and password are required."}, {status: 400});
    }
    await initializeDatabase();
    const result = await pool.query<UserRow>("SELECT id, name, email, password_hash FROM users WHERE email = $1", [email.toLowerCase()]);
    const user = result.rows[0];
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return NextResponse.json({error: "Invalid email or password."}, {status: 401});
    }
    await createSession(user.id);
    return NextResponse.json({user: {id: user.id, name: user.name, email: user.email}});
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json({error: "Login failed. Please try again."}, {status: 500});
  }
}
