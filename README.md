# Paper Lantern Studio — Learn Databases in 30 Days

> 🇹🇷 [Türkçe](README.tr.md)

Learn PostgreSQL and, more importantly, **why databases are designed the way they are** — by growing the database of a small game studio, one day at a time.

- **Theory and reasoning first.** Every day tells part of the studio's story, explains the idea behind it, and only then shows the SQL that is needed.
- **From zero.** No prior database knowledge is assumed.
- **Optional challenges.** Each day ends with a *Challenge* section for anyone who wants hands-on coding practice.
- **Run real SQL in your browser.** The companion website runs PostgreSQL inside the page, so you need nothing installed: **[database.suleymankilinc.com](https://database.suleymankilinc.com)**.

## 📅 Days

| Day | Topic | What you learn |
|----:|-------|----------------|
| 0 | [What is a database?](days/day00-what-is-a-database/README.md) | The big picture: what this course is, where you will be after 30 days, data vs information, why databases exist |
| 1 | [Your first table](days/day01-your-first-table/README.md) | Rows, columns and values; schema vs data; growing a table column by column; choosing columns and rows |
| 2 | [Data types and NULL](days/day02-types-and-null/README.md) | The everyday types, why money is never a float, what NULL really means |
| 3 | [Changing data: INSERT, UPDATE, DELETE](days/day03-changing-data/README.md) | Adding, changing and removing rows; what happens when you forget the WHERE |
| 4 | [Primary key and IDENTITY](days/day04-primary-key/README.md) | Why every row needs an identity, and how IDENTITY hands out the numbers |
| 5 | [Relationships: foreign key, 1:N](days/day05-relationships/README.md) | How rows point at each other, one-to-many, and how the database keeps the pointers honest |
| 6 | [Repeated data and anomalies](days/day06-anomalies/README.md) | Why copied facts go wrong (update, insert, delete anomalies) and the table that fixes it |
| 7 | [Constraints](days/day07-constraints/README.md) 🔥 | NOT NULL, UNIQUE, CHECK, DEFAULT, and the first hiring-wave crisis |
| 8 | [The ER model](days/day08-er-model/README.md) | Entities, attributes, relationships and cardinality: drawing the studio before building more |
| 9 | [1:1 and M:N relationships](days/day09-one-to-one-many-to-many/README.md) | The junction table, composite keys and the UNIQUE foreign key: the studio's first two games |
| 10 | [From ER diagram to tables](days/day10-er-to-tables/README.md) | The recipe, two keys to one table, and what happens on delete (CASCADE, SET NULL): Priya's bug tracker |
| 11 | [Functional dependencies](days/day11-functional-dependencies/README.md) | "If I know X, I know Y": testing a dependency with counts, closure and keys |
| 12 | [First normal form](days/day12-first-normal-form/README.md) | One value per cell: cleaning a messy play-tester sheet with unnest, trim and INSERT … SELECT |
| 13 | [2NF and 3NF](days/day13-second-and-third-normal-form/README.md) | Cutting a table along its dependencies, and proving nothing was lost: the tester data |
| 14 | [🔥 Hiring wave 2: UPSERT, BCNF, 4NF](days/day14-upsert-and-bcnf/README.md) | HR's old spreadsheet: clean it, merge it with INSERT … ON CONFLICT, and find who silently went missing; bonus BCNF and 4NF |
| 15 | [Filtering, sorting, CASE, NULL traps](days/day15-filtering-sorting-case-null/README.md) | "Label everyone junior or senior": WHERE, ORDER BY, LIMIT, LIKE, IN, BETWEEN, CASE, and the places where NULL changes the answer |
| 16 | [INNER JOIN](days/day16-inner-join/README.md) | "Who works on which game?": a join is every pair of rows filtered by a condition; rows with no partner disappear, matching pairs multiply |
| 17 | [Outer joins and self join](days/day17-outer-and-self-joins/README.md) | "Who is my manager?": LEFT, RIGHT and FULL JOIN keep unmatched rows; ON versus WHERE; a table joined with itself |
| 18 | [GROUP BY and HAVING](days/day18-group-by-and-having/README.md) | "Headcount and payroll per department": GROUP BY, HAVING, COUNT(*) versus COUNT(column), SUM and AVG with NULL salaries |
| 19 | [Subqueries and set operations](days/day19-subqueries-and-set-operations/README.md) | "Who is on no project at all?": scalar subqueries, IN, EXISTS, the NOT IN + NULL trap, UNION, INTERSECT and EXCEPT |
| 20 | [CTEs and recursive CTEs](days/day20-cte-and-recursive-cte/README.md) | "The hierarchy from Emre down": named queries with WITH; recursive CTEs walk the manager tree up and down |
| 21 | [🔥 Hiring wave 3: window functions](days/day21-window-functions/README.md) | A report by tomorrow: eight newcomers, OVER and PARTITION BY, ranking, running totals, LAG |
| 22 | [Transactions and ACID](days/day22-transactions-and-acid/README.md) | Moving budget between departments: BEGIN, COMMIT, ROLLBACK, SAVEPOINT, all or nothing |
| 23 | [Isolation and MVCC](days/day23-isolation-and-mvcc/README.md) | Two accountants, one budget: row versions, isolation levels, write skew, retry |
| 24 | [Lost updates, locks, deadlock](days/day24-locks-and-deadlock/README.md) | Hiring wave 4: 200 hires, one limit; FOR UPDATE, deadlock detected, lock order |
| 25 | [Indexes](days/day25-indexes/README.md) | The game is live: 100 000 play sessions; B-tree, composite, covering, partial indexes and their cost |
| 26 | [EXPLAIN and large data](days/day26-explain-and-large-data/README.md) | Why is the dashboard slow? EXPLAIN ANALYZE, loops, a function that hides an index, summary tables, scaling |
| 27 | [Views, roles and GRANT](days/day27-views-roles-and-grant/README.md) | A staff list without salaries; roles, GRANT, SQL injection and parameters |
| 28 | [Functions and triggers](days/day28-functions-and-triggers/README.md) | Who changed this salary? Functions, a procedure, a trigger and an audit table |
| 29 | [JSONB, NoSQL, CAP](days/day29-jsonb-nosql-cap/README.md) | Save files as JSONB with a GIN index; document and key-value stores, CAP, BASE |
| 30 | [🔥 Backup, migrations and the cloud](days/day30-backup-migrations-and-cloud/README.md) | The move to a new server: migrations, pg_dump and restore, checking that everything arrived, point-in-time recovery |

More days are on the way — see the [roadmap](ROADMAP.md) and meet the [cast](CAST.md).

**Appendix:** [A — PostgreSQL on your computer (Docker)](appendix/a-docker/README.md)

Each day lives in its own folder under [`days/`](days/):

```
days/day01-your-first-table/
├── README.md        the lesson (English)
├── README.tr.md     the lesson (Turkish)
├── day.json         title, summary, concepts and the list of SQL steps, used by the website
├── 01_*.sql …       the SQL steps, in order
└── *.svg            diagrams (made by web/scripts/make-diagrams.mjs)
```

## 💻 Run it on your computer

The website is enough to follow the course. If you prefer your own PostgreSQL server (new to Docker? read [Appendix A](appendix/a-docker/README.md) first):

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2. Copy `.env.example` to `.env` and choose your own password.
3. Start the server (PostgreSQL on port 5433, pgAdmin on http://localhost:5051):

   ```bash
   docker compose up -d
   ```

4. Run a day's SQL files in order. Bash / Git Bash:

   ```bash
   docker exec -i company-postgres psql -U company_user -d company_db < days/day01-your-first-table/01_create_departments.sql
   ```

   PowerShell (it has no `<` redirection):

   ```powershell
   Get-Content days/day01-your-first-table/01_create_departments.sql | docker exec -i company-postgres psql -U company_user -d company_db
   ```

5. Open an interactive SQL prompt to explore:

   ```bash
   docker exec -it company-postgres psql -U company_user -d company_db
   ```

## 🌐 The website

The site lives in [`web/`](web/) (Vite + React + TypeScript + Tailwind, PostgreSQL in the browser via [PGlite](https://pglite.dev)).
It reads the lessons straight from `days/` and `appendix/`, so the text is written only once; the build fails if a code block in a lesson no longer matches its file.

```bash
cd web
npm install
npm run dev
```
