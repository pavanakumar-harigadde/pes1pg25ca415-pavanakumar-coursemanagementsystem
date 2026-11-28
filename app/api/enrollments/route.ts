import {NextResponse} from "next/server";
import pool, {initializeDatabase} from "@/lib/PostgreSQL";
import {getCurrentUser} from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({error: "Authentication required."}, {status: 401});
  const result = await pool.query(
    "SELECT e.id, e.course_id, c.title, c.description, e.progress FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE e.user_id = $1 ORDER BY e.enrolled_at DESC",
    [user.id],
  );
  return NextResponse.json(result.rows);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({error: "Authentication required."}, {status: 401});
  try {
    const body: unknown = await request.json();
    const courseId = body && typeof body === "object" ? (body as {courseId?: unknown}).courseId : undefined;
    if (!Number.isInteger(courseId) || Number(courseId) <= 0) {
      return NextResponse.json({error: "A valid course is required."}, {status: 400});
    }
    await initializeDatabase();
    const result = await pool.query(
      "INSERT INTO enrollments (user_id, course_id) VALUES ($1, $2) RETURNING id, course_id, progress",
      [user.id, courseId],
    );
    return NextResponse.json(result.rows[0], {status: 201});
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return NextResponse.json({error: "You are already enrolled in this course."}, {status: 409});
    }
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23503") {
      return NextResponse.json({error: "That course does not exist."}, {status: 404});
    }
    console.error("Enrollment failed:", error);
    return NextResponse.json({error: "Enrollment failed. Please try again."}, {status: 500});
  }
}
