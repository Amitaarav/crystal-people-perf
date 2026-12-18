# Crystal People (Lite) — Architecture

## Overview
**Crystal People (Lite)** is a Next.js App Router application (Next.js `16.5.3`, React `19.3.1`, TypeScript, Tailwind CSS v4) for managing monthly performance check-ins across a 20-person team and 1 manager.

```text
app/
├── layout.tsx                   # Fonts (Bricolage Grotesque, Geist, Geist Mono) & base canvas
├── globals.css                  # Design tokens, browser surface styling, motion gating
├── page.tsx                     # Suspense-wrapped Server Component loading session & initial data
└── api/
    ├── auth/route.ts            # GET/POST/DELETE session cookie (cp_session)
    ├── employees/route.ts       # GET team roster + storageMode
    ├── reviews/route.ts         # GET scoped reviews, POST manager review (1–5 + unique guard)
    └── ai/
        ├── draft-review/route.ts    # Manager Review Assistant + consistency guardrail
        └── growth-summary/route.ts  # Employee Growth Summary + next steps

components/
├── CrystalPeopleApp.tsx         # Client shell routing LoginView / ManagerDashboard / EmployeeDashboard
├── LoginView.tsx                # Searchable role/user picker (1 manager + 20 employees)
├── ManagerDashboard.tsx         # Month selector, team averages, 20-person roster, score form + AI
├── EmployeeDashboard.tsx        # Monthly timeline, SVG trend chart, AI Growth Summary
└── CrystalIcons.tsx             # 1.5px-stroke geometric SVG icons

lib/
├── types.ts                     # Employee, Review, CreateReviewInput, StorageMode
├── seed-data.ts                 # Seeded 21 users + Oct/Nov 2026 sample reviews
├── db.ts                        # Supabase PostgREST client + in-memory fallback store
├── session.ts                   # HMAC-SHA256 signed HTTP-only cookie helpers
└── ai.ts                        # Server-side Groq / Gemini REST client + deterministic fallback

supabase/
├── schema.sql                   # Postgres tables, 1–5 CHECK constraints, UNIQUE (employee_id, month)
└── seed.sql                     # 1 manager + 20 employees + sample reviews
```

## Key Data & Security Boundaries
- **Server-only secrets**: `SUPABASE_SERVICE_ROLE_KEY`, `GROQ_API_KEY`, and `GEMINI_API_KEY` are read exclusively in server modules (`lib/db.ts`, `lib/ai.ts`).
- **Role enforcement**: `app/api/reviews/route.ts` restricts `POST` to `role === "manager"` and scopes `GET` for `role === "employee"` to their own `employee_id`.
- **Duplicate-review guard**: Enforced both in the UI (read-only view when a month's review exists) and on the server/database via `UNIQUE (employee_id, month)` returning `409 Conflict`.
