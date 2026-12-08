# Roadmap — 30 days

A planning document for the course. Lessons are written one day at a time; this page is the map.
Status: ✅ written · ⏳ planned.

## Principles

- **Theory and reasoning first, code only as much as needed.** Every day: story → idea → SQL → result → "why?" questions → optional challenge.
- **Live the problem before the solution.** For example, the update anomaly happens on Day 6; normalisation solves it in Week 2.
- **One studio, one story.** Every topic comes from a real need at Paper Lantern Studio.
- **Every week ends with a 🔥 studio crisis:** a challenge that reviews the whole week (Days 7, 14, 21 and 30). Most of them are **hiring waves**: new people must be added while respecting everything learned so far — spaced repetition without calling it that.
- **Docker is optional** and explained once, in [Appendix A](appendix/a-docker/README.md); lessons link to it.
- **Bonus** marks advanced topics that a beginner can skip.

## Week 0 — The big picture

| Day | Topic | Studio event | Status |
|----:|-------|--------------|:------:|
| 0 | What is a database? What this course is and where you will be after 30 days; data → information → knowledge → wisdom; why databases exist; where they are used; a short history; the map; how to study. No code. | The studio is still an idea | ✅ |

## Week 1 — Foundations

| Day | Topic | Studio event | Status |
|----:|-------|--------------|:------:|
| 1 | Your first table: table, row, column, value; schema vs data; CREATE, INSERT, ALTER TABLE ADD COLUMN (NULL appears), UPDATE … WHERE; choosing columns (vertical cut) and rows (horizontal cut) | The founders plan the departments; the whiteboard is wiped | ✅ |
| 2 | Data types and NULL (INTEGER, NUMERIC vs REAL for money, TEXT, DATE, BOOLEAN; "unknown" vs empty) | Budgets get numbers, some facts are not known yet | ✅ |
| 3 | Changing data: INSERT, UPDATE, DELETE, WHERE — and the UPDATE without WHERE disaster | A department moves floors; someone forgets the WHERE | ✅ |
| 4 | Primary key and IDENTITY: telling rows apart. `ADD COLUMN department_id … GENERATED ALWAYS AS IDENTITY PRIMARY KEY` numbers the existing rows by itself | The duplicate rows from Day 1's challenge | ✅ |
| 5 | Relationships: foreign key, 1:N | The first employees join departments | ✅ |
| 6 | Repeated data and anomalies (update, insert, delete) | The "Programer" typo; job titles move to their own table | ✅ |
| 7 | Constraints: NOT NULL, UNIQUE, CHECK, DEFAULT · 🔥 crisis | Hiring wave 1 — a wrong department number, caught by the foreign key; Priya breaks constraints on purpose | ✅ |

## Week 2 — Design

| Day | Topic | Studio event | Status |
|----:|-------|--------------|:------:|
| 8 | ER model: entities, attributes, relationships, cardinality | Drawing the studio on paper before building more | ✅ |
| 9 | 1:1 (FK + UNIQUE) and M:N (junction table) | The first game projects: many people per game, many games per person | ✅ |
| 10 | From ER diagram to tables | Turning the drawing into a schema | ⏳ |
| 11 | Functional dependencies | "If I know X, I know Y" | ⏳ |
| 12 | 1NF; cleaning data with INSERT … SELECT and unnest | A messy spreadsheet of play-testers arrives | ⏳ |
| 13 | 2NF and 3NF | Splitting the tester data properly | ⏳ |
| 14 | BCNF, 4NF *(bonus)* · UPSERT (INSERT … ON CONFLICT) · 🔥 crisis | Hiring wave 2 — HR sends the hiring list as an old spreadsheet: normalise it, then merge it | ⏳ |

## Week 3 — Asking questions

| Day | Topic | Studio event | Status |
|----:|-------|--------------|:------:|
| 15 | Filtering and sorting: WHERE, ORDER BY, LIMIT, LIKE, IN, BETWEEN, CASE WHEN · NULL traps (`= NULL`, IS NULL, COALESCE) | "Label everyone junior or senior" | ⏳ |
| 16 | INNER JOIN | Who works on which game? | ⏳ |
| 17 | LEFT / RIGHT / FULL JOIN, self join (`employees.manager_id`) | The studio grows managers: "who is my manager?" | ⏳ |
| 18 | Aggregates: GROUP BY, HAVING, COUNT(*) vs COUNT(column) | Headcount and payroll per department | ⏳ |
| 19 | Subqueries, EXISTS, the NOT IN + NULL trap · UNION / INTERSECT / EXCEPT | "Who is on no project at all?" | ⏳ |
| 20 | CTE · recursive CTE *(bonus)* | The full hierarchy from the CEO down to the newest intern | ⏳ |
| 21 | Window functions: RANK, ROW_NUMBER, LAG, running totals · 🔥 crisis | Hiring wave 3 — management wants newcomers per department and a quarterly report by tomorrow | ⏳ |

## Week 4 — The real world

| Day | Topic | Studio event | Status |
|----:|-------|--------------|:------:|
| 22 | Transactions and ACID (one user): BEGIN / COMMIT / ROLLBACK, autocommit, aborted transactions, SAVEPOINT, CHECK and consistency, durability and WAL | Moving budget from one project to another | ⏳ |
| 23 | Isolation and MVCC (two users): why dirty reads cannot happen, non-repeatable and phantom reads, READ COMMITTED vs REPEATABLE READ vs SERIALIZABLE, retrying on "could not serialize" | Two accountants look at the same budget | ⏳ |
| 24 | Lost updates, locks and deadlock: read → compute → write, atomic UPDATE, SELECT … FOR UPDATE, "deadlock detected", always lock in the same order | Hiring wave 4 — 200 hires before launch while Ingrid and Omar change the salary budget at the same moment | ⏳ |
| 25 | Indexes: B-tree, composite, covering, partial; the cost of an index | The game launches: millions of play sessions | ⏳ |
| 26 | EXPLAIN ANALYZE, large generated data (generate_series + setseed), denormalisation trade-offs · ☁️ scaling: bigger server (vertical) vs more servers (horizontal), read replicas | "Why is the dashboard so slow?" | ⏳ |
| 27 | Views, roles and GRANT; SQL injection and parameterised queries · ☁️ who can reach the server: network rules, SSL, secrets | A staff list without salaries for everyone else | ⏳ |
| 28 | Functions, procedures (PL/pgSQL), triggers, audit table | "Who changed this salary?" | ⏳ |
| 29 | JSONB and GIN indexes · document and key-value stores, CAP / BASE, polyglot persistence · ☁️ the same stores as managed cloud services | Player save files and the leaderboard | ⏳ |
| 30 | Backup, restore and migrations (pg_dump / pg_restore) · ☁️ moving to a managed cloud PostgreSQL, point-in-time recovery · 🔥 final crisis | The database moves to a new server in the cloud — and the old one dies halfway through | ⏳ |
| 🎓 | **Databases in the cloud** *(bonus)*: managed vs self-hosted, connection strings and pooling, regions and latency, replicas and failover, serverless databases, cost, vendor lock-in. Optional hands-on: connect `psql` to a free-tier managed PostgreSQL. | The studio chooses a cloud provider | ⏳ |
| 🎓 | **Final project** *(bonus)* | Design a new studio system from scratch | ⏳ |

## Website notes

- The site reads every lesson from `days/` and `appendix/` at build time, so text is never written twice. `web/scripts/check-content.mjs` fails the build if a SQL block in a README drifts from its `.sql` file.
- **PGlite is a single connection.** Days 23–24 need two sessions at once, which the browser cannot do with one database.
  Plan: run those experiments for real on PostgreSQL with two `psql` sessions, record each command and its output, and show them on the site as a **step-by-step timeline**: session A and session B side by side, a *Next* button reveals the next command and its result, so the visitor sees the exact moment money is lost.
  Day 22's single-user experiments run live in PGlite.
- Days 25–26 need large data. Generate it with `generate_series` and a fixed seed so every visitor sees the same numbers; keep the browser version smaller than the local one.

- Each lesson page keeps its in-browser database in IndexedDB, so a reload does not lose progress; *Run all steps* rebuilds the day from scratch; *Reset* deletes it.
- A **database panel** shows the tables, columns, types, rows and keys after every run, with new parts glowing green, changed cells yellow and removed ones red. When the first foreign keys exist (Day 5) it grows a small live ER diagram.
- **Interactive pieces ("widgets").** In a README, a block wrapped in `<div data-widget="name">` (with blank lines inside) is shown as an interactive widget on the website, while GitHub shows the plain Markdown inside. Names: `dikw`, `excel-vs-db`, `sectors`, `timeline`, `course-map`, `quiz` (`web/src/widgets/`). The build checks that every block is well-formed and the name exists.
- **Multiple-choice "why?" questions** live in the day's `day.json` (`quiz`); the README keeps the same questions as `<details>` for GitHub readers.
- **The course map** reads `days/roadmap.json` (all 31 days, titles and studio events in EN and TR); the build checks that written days agree with it. Keep it in sync with the tables above.
- **Findable by search engines and AI.** The site draws itself with JavaScript, so a crawler's first download used to be an empty page. After the build, `web/scripts/prerender.ts` writes each page with its lesson text already in the HTML (the app replaces it when it starts), plus canonical links, Open Graph / Twitter tags, schema.org data, `sitemap.xml`, `robots.txt` and a real `404.html`. The build stops if a lesson page ends up with almost no text. English only (the language switch lives in the browser). After each deploy that adds a day, `sitemap.xml` lists it automatically. **Manual, once:** add the site to Google Search Console, submit the sitemap and request indexing.
- **"Check my work".** Challenge tasks that change data are verified by read-only SELECTs listed in the day's `day.json` (`checks`), asked of the learner's own in-browser database; the README marks the spot with `<div data-widget="checks">`. Tasks that only read data are checked by the learner. The content check allows SELECT only.
- **Errors on purpose** are shown as plain ```sql blocks *without* a `-- file:` line: they are runnable on the site, but not part of any day's SQL steps, because every earlier step is replayed to prepare a later day, and a failing step would break it.
- **Still to do for the site:** an optional taster query at the end of Day 0; a studio status card (employees, departments, tables — read from the live database); a progress bar of 30 lanterns; badges.

## The cloud thread

Databases in real companies mostly run in the cloud, so the course explains it — always **in relation to databases**, never as a general cloud tutorial. It is woven into Week 4 as short ☁️ "cloud boxes" in the days where the problem appears (scaling on Days 26, access and secrets on 27, managed stores on 29, the move on 30), and gets one bonus day of its own (🎓 above). Keep vendor names to short "for example" lists; the ideas matter, not the products.

Docker (Appendix A) is the bridge: a container is a small, portable computer, and a managed cloud database is somebody else running that box for you.

## The cast

Who speaks in the lessons, their personalities, the days they appear on and the **hiring waves** (the weekly review loop) are in **[CAST.md](CAST.md)**.
In short: the three founders — Emre (Türkiye), Marek (Poland), Hana (South Korea) — carry the story; a few recurring department voices join when their department has the problem; everyone else is a row in a table.

## Data the studio will grow into

Decided as each day is written. Starting point: 3 founders → about 6 by Week 1 → about 25 by Week 3 → about 80 in Week 4.
Candidate tables: departments, employees, jobs, projects, project_members, salaries, budgets, bugs, players, purchases, sessions, saves, leaderboards, audit_log.
