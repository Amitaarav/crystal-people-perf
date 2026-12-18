# Crystal People (Lite) — Design System

## Visual World
A calm, high-clarity internal studio ledger: mineral chalk paper (`#F3F2EE`), archival card stock (`#FAF9F6`), tourmaline ink (`#111315`), azurite cobalt (`#183B8C`) for primary actions and active states, and tourmaline copper (`#9E472A`) for warnings, mismatches, and negative deltas.

## Typography
- **Display**: `Bricolage Grotesque` — crisp architectural headings (`-0.03em` tracking).
- **Body & UI**: `Geist` — high-legibility operational interface text.
- **Measurements & Scores**: `Geist Mono` with `tabular-nums` — scores (`1–5`), month codes (`2026-12`), and month-over-month deltas.

## Motion Grammar (Operate Mode)
- High-frequency controls (employee switching, score buttons `1–5`, month filters) use `120–160ms` transitions and zero stagger.
- `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for state transitions.
- Hover transforms gated behind `@media (hover: hover) and (pointer: fine)`.
- `prefers-reduced-motion: reduce` collapses spatial movement while keeping gentle opacity transitions.
