# STATUS — Paper Lantern Studio DB

Quick snapshot for the next session. Rules and full workflow live in [AGENTS.md](AGENTS.md); this file is the map and current state. Last updated: 2026-12-22.

## Current state

- **Course:** 31 lessons, Day 0–Day 30; **Days 0–25 written**. **Next: Day 26** — `EXPLAIN ANALYZE`, large data, denormalisation trade-offs, ☁️ scaling box.
- **Site:** `web/` (Vite 5, React 18, TypeScript, Tailwind 4, PGlite). `npm run build` passes: 26 day folders, 290 file-backed SQL blocks match.
- **Hosting:** the live site is served by **Cloudflare** (`web/wrangler.jsonc`); `netlify.toml` is a leftover of the earlier host.
- **Branch:** `main`. Never push/deploy without the owner's explicit approval (a push to `main` leads to a deployment). Days 21–25 are committed, **not pushed**.
- **Engines differ:** Docker is PostgreSQL 16; PGlite 0.6.1 in the browser reports PostgreSQL 19. Query plans can differ (Day 25 explains skip scan), so check plan lessons in both.
- **Docker:** `tools/verify_day.sh` needs Docker Desktop (`company-postgres`, port 5433).

## Recent days (all EN + TR)

| Day | Folder | Lesson focus | Challenge (optional) | Diagram / widget |
|----:|--------|--------------|----------------------|------------------|
| 21 | `day21-window-functions/` | `OVER`, `PARTITION BY`, ranking, running totals, `lag`; hiring wave 3 | `pay_ranking` | `window-vs-group.svg` |
| 22 | `day22-transactions-and-acid/` | `BEGIN`/`COMMIT`/`ROLLBACK`/`SAVEPOINT`, ACID | move 15 000 to Audio | `transaction.svg` |
| 23 | `day23-isolation-and-mvcc/` | MVCC, isolation levels, write skew, retry | `isolation_answers` | `mvcc.svg`, `two-sessions` |
| 24 | `day24-locks-and-deadlock/` | lost update, `FOR UPDATE`, deadlock; hiring wave 4 (200) | move limit, `launch_seats` | `deadlock.svg`, `two-sessions` |
| 25 | `day25-indexes/` | B-tree, composite, covering, partial, cost | three indexes | `b-tree.svg` |

## Database state after Day 25 (after replaying Days 1–25)

- **223 employees** (15 before Day 21, +8 on Day 21, +200 on Day 24). New speakers hired on Day 21: Zeynep, Burak, Omar.
- Day 22 moved money: Programming 240000, Marketing 100000, Art 190000, QA 90000; total of department budgets 870000.50 (Audio `NULL`).
- Day 24 adds `salary_budget` (one monthly limit per department).
- Day 25 adds `play_sessions` (100 000 rows, deterministic) with indexes `play_sessions_game_time_idx`, `play_sessions_player_minutes_idx`, `play_sessions_crash_idx`.

## Two-session stories (Days 23–24)

The browser database has one connection, so the stories are recorded on real PostgreSQL: scenarios in `tools/scenarios/`, recorder `tools/record_sessions.py`, and each README holds the result as a Markdown table inside `<div data-widget="two-sessions">`. The tables are written by hand from the recorder output; re-record if a scenario changes.

## Files that matter

```
AGENTS.md               full rules + workflow for writing a day
STATUS.md               this quick snapshot
ROADMAP.md              plan, statuses; Days 0–25 are ✅
CAST.md                 who may speak
days/roadmap.json       all 31 titles/events; day.json title + week must match it exactly
web/scripts/check-content.mjs  build-time content checks
web/scripts/make-diagrams.mjs  all EN/TR SVGs
tools/verify_day.sh     replay Days 1..N on real PostgreSQL in Docker
tools/inject_sql.py     paste SQL files into README placeholders
tools/day_docs.py       add README day rows + flip ROADMAP (not atomic; validate rows)
tools/record_sessions.py  record a two-session scenario on PostgreSQL
```

## Commands

```powershell
# Content + types + production build (from repo root)
node web/scripts/check-content.mjs
cd web; npx tsc --noEmit; npm run build; cd ..

# After editing README placeholders / SQL:
python tools/inject_sql.py days/dayNN-slug

# Diagrams (run from web/); restore Day 1 files afterwards:
cd web; node scripts/make-diagrams.mjs; cd ..
git checkout -- days/day01-your-first-table/

# Real PostgreSQL replay (needs Docker running):
bash tools/verify_day.sh 18

# Dev server for browser tests (restart after adding a new day folder):
npm run dev --prefix web -- --port 5173
```

## Testing status for Days 21–25

- `bash tools/verify_day.sh N` for 21–25 on PostgreSQL 16: all steps pass; checks are false before and true after the challenge solutions.
- Browser (dev server): “Run all steps” passes for 21–25 (about 15 s), every error on purpose shows the message the lesson quotes, checks start at 0 of 3; Day 23 two-session widget checked in EN, TR and at phone width.
- Day 20 quiz fixed: `UNION` is also allowed in a recursive CTE.

## Rules worth remembering before editing

- Write theory/story first, code only as needed; EN + natural TR in parallel; only cast members speak (`> **Name:** text`).
- Each README follows the fixed section order; SQL blocks come from `{{sql:file.sql}}` placeholders and `inject_sql.py`, never hand-edited.
- Quiz in README `<details>` and `day.json` must stay identical; vary correct-answer positions across questions.
- Step files must never fail when replayed; errors on purpose are plain ```sql blocks without `-- file:`.
- Every demo query has `ORDER BY`; avoid `CURRENT_DATE` in steps/checks; ASCII names.
- Checks are read-only `SELECT`s whose first column is boolean; use `to_regclass('public.x') IS NOT NULL` for table-exists checks; 42P01/42703 means “Not yet”.
- Challenge results must not be required by later days' steps.
- A day's `title`/`week` in `day.json` must equal `days/roadmap.json` exactly (Day 20 TR title is `CTE'ler ve özyinelemeli CTE`, no extra suffix).
- `make-diagrams.mjs` rewrites Day 1 SVGs too; restore `days/day01-your-first-table/` after running it.
- Never push/deploy without explicit approval.

## Next session checklist (Day 26)

1. Read ROADMAP Day 26 and the cloud thread (scaling box).
2. Build on `play_sessions`; keep the browser replay fast (all days replay on every lesson).
3. Follow the AGENTS.md workflow, then update this file.
