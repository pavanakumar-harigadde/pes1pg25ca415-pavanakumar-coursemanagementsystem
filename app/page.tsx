import Link from "next/link";

export default function HomePage() {
  return <main className="shell"><nav className="nav"><Link className="brand" href="/">LearnSpace</Link><Link className="nav-link" href="/login">Sign in</Link></nav>
    <section className="page"><div className="hero"><p className="eyebrow">Online learning, made simple</p><h1>Build skills that move you forward.</h1><p className="lead">LearnSpace helps you discover practical courses, enroll in a learning path, and see your progress at a glance.</p><Link className="button" href="/register">Get started</Link></div>
      <div className="cards"><article className="card"><h2>Learn at your pace</h2><p>Choose courses that fit your goals and continue whenever you are ready.</p></article><article className="card"><h2>Track progress</h2><p>Your dashboard keeps every enrollment and completion milestone in one place.</p></article><article className="card"><h2>Secure by design</h2><p>Protected server-rendered data ensures each student sees only their own courses.</p></article></div>
    </section></main>;
}
