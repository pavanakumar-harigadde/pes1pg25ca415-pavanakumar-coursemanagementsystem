"use client";

import Link from "next/link";
import {useRouter} from "next/navigation";
import {useState} from "react";
import type {User} from "@/models/User";
import type {Enrollment} from "@/models/Enrollment";

type Course = {id: number; title: string; description: string};

export default function DashboardClient({user, enrollments: initial, courses}: {user: User; enrollments: Enrollment[]; courses: Course[]}) {
  const router = useRouter();
  const [enrollments] = useState(initial);
  const [message, setMessage] = useState("");
  const enrolledIds = new Set(enrollments.map((item) => item.course_id));
  async function enroll(courseId: number) {
    setMessage("");
    const response = await fetch("/api/enrollments", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({courseId})});
    const data = await response.json();
    if (!response.ok) return setMessage(data.error);
    window.location.reload();
  }
  async function logout() {
    await fetch("/api/logout", {method: "POST"});
    router.push("/login");
  }
  return <main className="shell"><nav className="nav"><Link className="brand" href="/">LearnSpace</Link><button className="button secondary" onClick={logout}>Sign out</button></nav>
    <section className="page"><div className="dashboard-header"><div><p className="eyebrow">Student dashboard</p><h1>Welcome, {user.name.split(" ")[0]}.</h1><p className="lead">Keep building your future, one course at a time.</p></div></div>
      <h2>My courses</h2>{enrollments.length === 0 ? <p className="empty">You have not enrolled in a course yet. Choose one below to get started.</p> : <div className="course-grid">{enrollments.map((course) => <article className="card course-card" key={course.id}><h2>{course.title}</h2><p>{course.description}</p><div className="progress-row"><span>Progress</span><strong>{course.progress}%</strong></div><div className="progress-track"><div className="progress-fill" style={{width: `${course.progress}%`}} /></div></article>)}</div>}
      <h2 style={{marginTop: 44}}>Explore courses</h2>{message && <div className="form-message error">{message}</div>}<div className="course-grid">{courses.map((course) => { const id = course.id; return <article className="card course-card" key={id}><h2>{course.title}</h2><p>{course.description}</p><button className="button" disabled={enrolledIds.has(id)} onClick={() => enroll(id)}>{enrolledIds.has(id) ? "Enrolled" : "Enroll now"}</button></article>; })}</div>
    </section></main>;
}
