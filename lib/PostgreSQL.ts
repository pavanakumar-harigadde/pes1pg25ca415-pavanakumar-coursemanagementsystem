import {Pool} from "pg";

const connectionString = process.env.POSTGRESQL_URI;

const globalForPostgres = globalThis as unknown as {postgresPool?: Pool};

export const pool =
  globalForPostgres.postgresPool ??
  new Pool({
    connectionString,
    max: 10,
    ssl: process.env.NODE_ENV === "production" ? {rejectUnauthorized: false} : undefined,
  });

if (process.env.NODE_ENV !== "production") globalForPostgres.postgresPool = pool;

let initialization: Promise<void> | undefined;

export async function initializeDatabase() {
  if (!connectionString) throw new Error("POSTGRESQL_URI must be configured in the environment.");
  if (!initialization) {
    initialization = (async () => {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query("SELECT pg_advisory_xact_lock($1)", [742019]);
        await client.query(`
          CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
          CREATE TABLE IF NOT EXISTS courses (
            id SERIAL PRIMARY KEY,
            title VARCHAR(160) NOT NULL,
            description TEXT NOT NULL,
            progress INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100)
          );
          CREATE TABLE IF NOT EXISTS enrollments (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
            progress INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
            enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            UNIQUE(user_id, course_id)
          );

          WITH ranked_courses AS (
            SELECT id, MIN(id) OVER (PARTITION BY title) AS canonical_id
            FROM courses
          ),
          merged_enrollments AS (
            SELECT e.user_id, ranked.canonical_id AS course_id,
                   MAX(e.progress) AS progress, MIN(e.enrolled_at) AS enrolled_at
            FROM enrollments e
            JOIN ranked_courses ranked ON ranked.id = e.course_id
            WHERE ranked.id <> ranked.canonical_id
            GROUP BY e.user_id, ranked.canonical_id
          )
          INSERT INTO enrollments (user_id, course_id, progress, enrolled_at)
          SELECT user_id, course_id, progress, enrolled_at
          FROM merged_enrollments
          ON CONFLICT (user_id, course_id) DO UPDATE
          SET progress = GREATEST(enrollments.progress, EXCLUDED.progress),
              enrolled_at = LEAST(enrollments.enrolled_at, EXCLUDED.enrolled_at);

          WITH ranked_courses AS (
            SELECT id, MIN(id) OVER (PARTITION BY title) AS canonical_id
            FROM courses
          )
          DELETE FROM courses
          WHERE id IN (
            SELECT id FROM ranked_courses WHERE id <> canonical_id
          );

          CREATE UNIQUE INDEX IF NOT EXISTS courses_title_unique_idx ON courses (title);
        `);
        await client.query(`
          INSERT INTO courses (title, description, progress) VALUES
            ('Web Frameworks', 'Build production-ready applications with modern web frameworks.', 60),
            ('Database Systems', 'Learn relational data modelling, queries, and reliable persistence.', 25),
            ('API Design', 'Design clear, secure, and maintainable HTTP APIs.', 0)
          ON CONFLICT (title) DO NOTHING;
        `);
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    })().catch((error: unknown) => {
      initialization = undefined;
      throw error;
    });
  }
  return initialization;
}

export default pool;
