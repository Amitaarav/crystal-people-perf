# Crystal People (Lite) — One-Page Technical Document

## 1. Architecture
Crystal People (Lite) is a Next.js App Router application (Next.js `16.5.3`, React `19.3.1`, TypeScript, Tailwind CSS v4) backed by Supabase Postgres and a server-side AI integration (Groq `llama-3.3-70b-versatile` or Gemini `gemini-2.0-flash`).

- **Client Views**: `LoginView` (hardcoded role/user picker for 1 manager and 20 employees), `ManagerDashboard` (20-person roster, 1–5 scoring across Output Quality, Attendance, and Teamwork, AI Review Assistant, duplicate-review guard), and `EmployeeDashboard` (personal score timeline, SVG trajectory chart, AI Growth Summary).
- **Server API Routes**: `/api/auth` (HMAC-signed `cp_session` HTTP-only cookie), `/api/employees`, `/api/reviews`, `/api/ai/draft-review`, and `/api/ai/growth-summary`. All database and AI calls execute server-side so `SUPABASE_SERVICE_ROLE_KEY`, `GROQ_API_KEY`, and `GEMINI_API_KEY` are never exposed to the browser.

## 2. Database Schema (Supabase Postgres)
Defined in `supabase/schema.sql` and seeded via `supabase/seed.sql`:
- **`employees`**: `id` (uuid PK), `name`, `role` (`'manager' | 'employee'`), `title`, `email` (unique), `created_at`.
- **`reviews`**: `id` (uuid PK), `employee_id` (FK → `employees`), `reviewer_id` (FK → `employees`), `month` (`date`, normalized to `YYYY-MM-01`), `output_quality` (`1..5` check), `attendance` (`1..5` check), `teamwork` (`1..5` check), `comment`, `ai_assisted` (`boolean`), `created_at`.
- **Constraint**: `UNIQUE (employee_id, month)` enforces one review per employee per month at the database level.

## 3. AI Flow
- **Manager Review Assistant (`POST /api/ai/draft-review`)**: Accepts the manager's 1–5 scores, rough bullet notes, and recent past comments. Returns JSON `{ draft, consistencyWarning }`. The system prompt instructs the model not to invent facts and to ensure low scores (`<= 2`) are addressed constructively rather than praised. `consistencyWarning` flags vague notes or score-comment mismatches.
- **Employee Growth Summary (`POST /api/ai/growth-summary`)**: Reads the employee's full review history and returns `{ summary, nextSteps }` grounded in actual score changes and manager comments.
- **Resilience**: If `GROQ_API_KEY` and `GEMINI_API_KEY` are unset or fail, both endpoints fall back to deterministic local synthesis so review submission is never blocked.

## 4. Security Tradeoffs & Limitations
- **Prototype Auth**: Hardcoded user selection uses an HMAC-SHA256 signed HTTP-only cookie (`cp_session`) rather than password/OAuth authentication.
- **No RLS**: Because there is no Supabase Auth JWT per user, database queries run server-side through `SUPABASE_SERVICE_ROLE_KEY` with role checks enforced in Next.js API routes (`/api/reviews` restricts `POST` to `manager` and scopes `GET` for `employee` to their own `employee_id`).
- **Local Demo Fallback**: When `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` are absent, `lib/db.ts` falls back to an in-memory store seeded with the same 21 users and sample reviews.

---

## Short Note: Why We Used AI This Way & What We Would Improve

**Why this AI approach:** Managers writing 20 monthly check-ins often rush into vague comments ("good job") or accidentally write upbeat prose alongside a 2/5 score. Using AI as a **human-in-the-loop Review Assistant** turns rough bullet notes into clear, score-consistent feedback while keeping the manager in full control—they edit and approve every word. On the employee side, the **Growth Summary** turns isolated monthly rows into an actionable trajectory.

**What we would improve with more time:**
1. **Real Auth & Row-Level Security (RLS):** Replace the hardcoded picker with Supabase Auth and Postgres RLS policies so employees can only query their own rows at the database layer.
2. **Prompt Evals & Bias Checks:** Build a small evaluation suite testing score-comment alignment and checking for gendered or inconsistent phrasing across team members.
3. **Edit/Audit History & Trend Alerts:** Allow managers to amend submitted reviews with an audit log and automatically surface multi-month drops (e.g., two consecutive months of Attendance `<= 2`).
