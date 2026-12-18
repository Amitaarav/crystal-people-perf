# Crystal People (Lite)

Internal monthly performance check-in tool for Crystal Group (1 manager, 20 employees) built with Next.js App Router, Supabase Postgres, and a free server-side AI API (Groq or Gemini).

## Documentation

- [TECHNICAL_DOC.md](TECHNICAL_DOC.md) — One-page technical document (architecture, schema, AI flow, security tradeoffs) and short AI reflection note.
- [ARCHITECTURE.md](ARCHITECTURE.md) — Directory layout, API routes, and data boundaries.
- [PRODUCT.md](PRODUCT.md) — Product truth and role definitions.
- [DESIGN.md](DESIGN.md) — Visual tokens, typography, and motion grammar.

## Setup

1. Copy `.env.example` to `.env.local` and add your keys:
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (optional for local demo; falls back to an in-memory store if omitted)
   - `GROQ_API_KEY` or `GEMINI_API_KEY` (optional; falls back to deterministic local drafting if omitted)
2. In your Supabase SQL Editor, run `supabase/schema.sql` followed by `supabase/seed.sql`.
3. Install and run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to sign in as the Manager (`Amit Verma`) or any of the 20 employees.
