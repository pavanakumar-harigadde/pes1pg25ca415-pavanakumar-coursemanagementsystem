# LearnSpace - Online Course Management System

LearnSpace is a Next.js App Router application where a student can register, sign in, enroll in courses, and view course progress.

## Assessed concepts

1. **API Route Handlers**: registration, login, logout, and enrollment APIs are implemented under `app/api`.
2. **PostgreSQL connectivity**: `lib/PostgreSQL.ts` creates the tables and seed courses on first use.
3. **User authentication**: passwords are hashed with `crypto.scrypt`, and protected pages use a signed HTTP-only session cookie.

## Run locally

1. Create a PostgreSQL database.
2. Copy `.env.example` to `.env.local` and set:

   ```text
   POSTGRESQL_URI=postgresql://username:password@localhost:5432/course_management
   SESSION_SECRET=use-a-long-random-secret
   ```

3. Install dependencies and start the development server:

   ```bash
   npm install
   npm run dev
   ```

Open `http://localhost:3000`, register a student, sign in, and enroll in a course. The database tables and sample courses are created automatically.

## Verification checklist

- Register with valid and invalid data.
- Confirm duplicate registration returns `409`.
- Sign in with valid and invalid credentials.
- Open `/dashboard` without a session and confirm redirect to `/login`.
- Enroll in a course and refresh the dashboard.
- Try enrolling in the same course again and confirm it is rejected with `409`.
- Confirm the dashboard displays only the signed-in student's enrollments.

## Build validation

```bash
npm run lint
npm run build
```
