# STATUS — Paper Lantern Studio DB

Quick snapshot for the next session. Rules and full workflow live in [AGENTS.md](AGENTS.md); this file is the map and current state. Last updated: 2026-12-21.

## Current state

- **Course:** 31 lessons, Day 0–Day 30; **Days 0–20 written**. **Next: Day 21** — window functions (`RANK`, `ROW_NUMBER`, `LAG`, running totals) + hiring wave 3.
- **Site:** `web/` (Vite 5, React 18, TypeScript, Tailwind 4, PGlite). `npm run build` passes: 21 day folders, 232 file-backed SQL blocks match.
- **Branch:** `main`. Never push/deploy without the owner's explicit approval; Netlify deploys `main` on pushes that touch lessons/site files.
- **Docker:** `tools/verify_day.sh` needs Docker Desktop (`company-postgres`, port 5433). If Docker is not running, replay/verification can be done in-memory with PGlite (same engine as the browser), then run `verify_day.sh` once Docker is up.

## Recent days (all fully written EN + TR)

| Day | Folder | Lesson focus | Challenge table (optional) | Diagram |
|----:|--------|--------------|----------------------------|---------|
| 18 | `days/day18-group-by-and-having/` | `GROUP BY`, `HAVING`, `COUNT(*)` vs `COUNT(column)`, aggregates + NULL, grouping by several columns | `dept_report` (`department_name`, `people`, `known_salaries`, `missing_salaries`, `payroll`) | `group-by.svg` / `.tr.svg` |
| 19 | `days/day19-subqueries-and-set-operations/` | scalar subqueries, `IN`, `NOT IN` + NULL trap, `EXISTS` / `NOT EXISTS`, `UNION` / `UNION ALL` / `INTERSECT` / `EXCEPT` | `no_project` (`full_name`, `department_name`) | `subqueries-set-ops.svg` / `.tr.svg` |
| 20 | `days/day20-cte-and-recursive-cte/` | `WITH`, `WITH RECURSIVE`, anchor + recursive member, walking the manager tree up and down, `GROUP BY` on a recursive result | `org_levels` (`full_name`, `manager`, `level`) | `org-tree.svg` / `.tr.svg` |

All Day 18–20 step files are **read-only SELECTs**: they add no tables or rows, so the database state after Day 20 is the same as after Day 17. Their challenge tables are optional and not used by later steps.

## Database state after Day 20 (after replaying Days 1–20)

- 15 employees, 8 departments, 2 games, 9 assignments.
- 12 known salaries, 3 `NULL` salaries (Emre, Marek, Hana); known monthly payroll **39300**.
- Departments: 8 total; **Marketing has 0 employees**. Per department `(people / known salaries / known payroll)`:
  - Art 3/2/6200 · Audio 1/1/3100 · Finance 1/1/4600 · Game Design 2/1/4200 · Marketing 0/0/NULL · Production 1/1/4800 · Programming 3/2/5800 · QA 4/4/10600.
- Manager tree: Emre (root, level 0) → 8 direct reports (level 1): Marek, Hana, Priya, Ingrid, Amara, Kenji, Mateus, Mina. Level 2 (6): Lucas (under Marek), Sofia + Deniz (under Hana), Tomas + Chloe + Yuki (under Priya).
- No assignment (8): Amara, Chloe, Deniz, Ingrid, Lucas, Mina, Tomas, Yuki.

## Files that matter

```
AGENTS.md               full rules + workflow for writing a day
STATUS.md               this quick snapshot
ROADMAP.md              plan, statuses; Days 0–20 are ✅
CAST.md                 who may speak; Zeynep and Burak have not spoken yet (need an employee row first)
README.md / README.tr.md course front page; day rows 18–20 added
days/roadmap.json       all 31 titles/events; day.json title + week must match it exactly
days/day18..20-*/       SQL steps, day.json, README(.tr).md, diagram SVGs
web/scripts/check-content.mjs  build-time content checks
web/scripts/make-diagrams.mjs  all EN/TR SVGs (days 01–20)
tools/verify_day.sh     replay Days 1..N on real PostgreSQL in Docker
tools/inject_sql.py     paste SQL files into README placeholders
tools/day_docs.py       add README day rows + flip ROADMAP (runs README.md first, then README.tr.md, then ROADMAP — not atomic; validate args/rows)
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

## Testing status for Days 18–20

- PGlite in-memory replay Days 1–20: all SQL steps pass; outputs checked.
- Real PostgreSQL 16.15 via Docker (`bash tools/verify_day.sh 18`, `19`, `20` — using Git Bash on Windows): all pass. Note: `bash` on Windows may resolve to WSL bash; use `C:\Program Files\Git\bin\bash.exe` if Docker/cygpath/python are not found.
- Challenge solutions + all 3 checks per day: `0 of 3 done` before challenge, all `true` after (PGlite; solutions use the same SQL as checks).
- Browser (dev server): Days 18–20 “Run all steps” pass; all errors/traps show the intended messages and the next query still works; TR switch works (diagram + labels).
- `npm run build`: passes.
- Not pushed/deployed; push needs explicit owner approval.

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

## Next session checklist (Day 21)

1. Read ROADMAP Day 21 event (hiring wave 3, quarterly report by tomorrow) and CAST hiring waves.
2. Design window-function lesson on existing data; likely no new schema unless needed (if introducing Zeynep/Burak, add an `employees` row and update counts/checks).
3. Follow the AGENTS.md workflow for Day 21, then update this STATUS.md (Days 0–20 → 0–21, next day, data state, testing).
