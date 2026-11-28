"use client";

import Link from "next/link";
import {useRouter} from "next/navigation";
import {FormEvent, useState} from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setMessage("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/register", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(Object.fromEntries(form))});
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return setMessage(data.error);
    router.push("/login?registered=1");
  }
  return <main className="auth-wrap"><section className="auth-card">
    <Link className="brand" href="/">LearnSpace</Link><p className="eyebrow">Start learning</p><h1>Create account</h1>
    <p className="lead">Register to save courses and track your progress.</p>
    <form className="form" onSubmit={submit}>
      <div className="field"><label htmlFor="name">Full name</label><input id="name" name="name" required minLength={2} /></div>
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required /></div>
      <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" minLength={8} required /></div>
      {message && <div className="form-message error">{message}</div>}<button className="button" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
    </form><p className="course-meta">Already registered? <Link href="/login">Sign in</Link></p>
  </section></main>;
}
