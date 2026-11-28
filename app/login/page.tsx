"use client";

import Link from "next/link";
import {useRouter} from "next/navigation";
import {FormEvent, useState} from "react";

export default function LoginPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setMessage("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/login", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(Object.fromEntries(form))});
    const data = await response.json(); setLoading(false);
    if (!response.ok) return setMessage(data.error);
    router.push("/dashboard");
  }
  return <main className="auth-wrap"><section className="auth-card">
    <Link className="brand" href="/">LearnSpace</Link><p className="eyebrow">Welcome back</p><h1>Sign in</h1>
    <p className="lead">Continue your learning journey.</p>
    <form className="form" onSubmit={submit}>
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required /></div>
      <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" required /></div>
      {message && <div className="form-message error">{message}</div>}<button className="button" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
    </form><p className="course-meta">New to LearnSpace? <Link href="/register">Create an account</Link></p>
  </section></main>;
}
