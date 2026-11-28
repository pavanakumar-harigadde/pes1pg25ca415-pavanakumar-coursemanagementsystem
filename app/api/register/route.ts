import {NextResponse} from "next/server";
import pool, {initializeDatabase} from "@/lib/PostgreSQL";
import {hashPassword} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({error: "Invalid request body."}, {status: 400});
    const {name, email, password} = body as Record<string, unknown>;
    if (typeof name !== "string" || name.trim().length < 2 ||
        typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof password !== "string" || password.length < 8) {
      return NextResponse.json({error: "Name, valid email, and a password of at least 8 characters are required."}, {status: 400});
    }
    await initializeDatabase();
    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
      [name.trim(), email.trim().toLowerCase(), await hashPassword(password)],
    );
    return NextResponse.json({user: result.rows[0]}, {status: 201});
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return NextResponse.json({error: "An account with that email already exists."}, {status: 409});
    }
    console.error("Registration failed:", error);
    return NextResponse.json({error: "Registration failed. Please try again."}, {status: 500});
  }
}
