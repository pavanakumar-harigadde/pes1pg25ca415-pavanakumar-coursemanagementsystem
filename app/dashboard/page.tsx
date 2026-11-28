import {redirect} from "next/navigation";
import pool, {initializeDatabase} from "@/lib/PostgreSQL";
import {getCurrentUser} from "@/lib/auth";
import type {Enrollment} from "@/models/Enrollment";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  await initializeDatabase();
  const result = await pool.query<Enrollment>(
    "SELECT e.id, e.course_id, c.title, c.description, e.progress FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE e.user_id = $1 ORDER BY e.enrolled_at DESC",
    [user.id],
  );
  const courses = await pool.query<{id: number; title: string; description: string}>("SELECT id, title, description FROM courses ORDER BY id");
  return <DashboardClient user={user} enrollments={result.rows} courses={courses.rows} />;
}
