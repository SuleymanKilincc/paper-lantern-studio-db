# Day 19 — Subqueries and set operations: who is on no project at all?

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to put one query **inside another** (a subquery), how `IN`, `EXISTS` and `NOT EXISTS` use it, why `NOT IN` goes wrong when the list contains `NULL`, and how `UNION`, `INTERSECT` and `EXCEPT` combine result sets.

**Code today:** five steps and three traps on purpose.

---

## 🔁 Remember Days 9, 15, 17 and 18

- Day 9: `assignments` holds one row for each "this person works on this game". It sits between `employees` and `games`.
- Day 15: `x NOT IN (..., NULL)` is never true, because `x <> NULL` is unknown.
- Day 17: `LEFT JOIN … WHERE a.employee_id IS NULL` is an anti-join: it finds people with no partner.
- Day 18: `AVG(salary)` ignores NULL and gives one number; we can use that number inside another query.

---

## 📖 The story

Hana is planning the next sprint and needs a list nobody has asked for yet.

> **Hana:** I know who works on which game. Now I need the opposite: who is on **no project at all**?
>
> **Marek:** Easy. List the nine assignment rows and cross names off the staff list by hand.
>
> **Emre:** We have fifteen people and two games. When the list grows, crossing off by hand stops working. SQL can ask one question inside another.
>
> **Priya:** Then be careful with `NOT IN`. One `NULL` in the list and your answer quietly becomes empty.
>
> **Ingrid:** While you are there: who earns more than the studio average? The average is a question of its own too.

---

## 🧠 A query inside a query, and sets combined

![A subquery feeding an outer query, and the four set operations](subqueries-set-ops.svg)

A **subquery** is a `SELECT` inside parentheses. It can return:

- **one value** (a *scalar subquery*) — use it wherever a single value is allowed, such as after `>` or in `SELECT`;
- **a list of values** — use it with `IN` or `NOT IN`;
- **rows to test for existence** — use it with `EXISTS` or `NOT EXISTS`.

Set operations work on **two complete result sets** with the same number of columns and matching types:

- `UNION` — rows in the first **or** second result, duplicates removed;
- `UNION ALL` — the same, but duplicates kept;
- `INTERSECT` — rows in **both** results;
- `EXCEPT` — rows in the first result that are **not** in the second.

---

## 🛠️ The steps

### Step 1 — a scalar subquery

```sql
-- file: 01_scalar_subquery.sql
-- Day 19 / step 1: a query inside a query can produce one value

-- the studio average on its own (known salaries only)
SELECT round(avg(salary), 2) AS studio_average
FROM employees;

-- who earns more than that average? the inner query runs first and gives one number
SELECT full_name, salary
FROM employees
WHERE salary > (SELECT avg(salary) FROM employees)
ORDER BY salary DESC, full_name;

-- a scalar subquery can also stand in the SELECT list like a single value
SELECT full_name, salary,
       (SELECT round(avg(salary), 2) FROM employees) AS studio_average
FROM employees
WHERE salary IS NOT NULL
ORDER BY salary DESC, full_name;
```

- `(SELECT avg(salary) FROM employees)` returns **one number**: the average of the known salaries, `3275.00`. The outer query compares each salary with that number.
- Five people earn more than the average: Amara, Ingrid, Kenji, Priya and Sofia. Emre, Marek and Hana have `NULL` salaries, so the comparison is unknown and they are not returned.
- A scalar subquery can also stand in the `SELECT` list, like a constant that is calculated by the database.

### Step 2 — `IN` and the `NOT IN` + `NULL` trap

```sql
-- file: 02_in_and_not_in.sql
-- Day 19 / step 2: IN checks membership in a list produced by a subquery

-- managers: their employee_id appears as somebody's manager_id
SELECT full_name
FROM employees
WHERE employee_id IN (SELECT manager_id FROM employees)
ORDER BY full_name;

-- who is NOT a manager? NOT IN looks right, but the subquery contains NULL (Emre's manager_id)
SELECT full_name
FROM employees
WHERE employee_id NOT IN (SELECT manager_id FROM employees)
ORDER BY full_name;

-- remove the NULL from the subquery list and the answer appears (11 people)
SELECT full_name
FROM employees
WHERE employee_id NOT IN (SELECT manager_id FROM employees WHERE manager_id IS NOT NULL)
ORDER BY full_name;
```

- The inner query `SELECT manager_id FROM employees` returns the ids of people who manage somebody. `IN` keeps employees whose id is in that list: Emre, Hana, Marek and Priya.
- `NOT IN` should give everyone else, but it returns **no rows**. The inner list contains Emre's `NULL` manager_id, and `employee_id <> NULL` is unknown for **every** row. A single NULL poisons the whole `NOT IN`.
- Removing the NULL in the subquery gives the 11 people who manage nobody. `NOT EXISTS` or `EXCEPT` would also work; the next steps show them.

### Step 3 — `EXISTS` and `NOT EXISTS`

```sql
-- file: 03_exists.sql
-- Day 19 / step 3: EXISTS asks "is there at least one matching row?"

-- departments that have at least one employee (Marketing disappears again)
SELECT d.department_name
FROM departments AS d
WHERE EXISTS (
    SELECT 1
    FROM employees AS e
    WHERE e.department_id = d.department_id
)
ORDER BY d.department_name;

-- who is on no project at all? NOT EXISTS does not care about NULLs
SELECT e.full_name
FROM employees AS e
WHERE NOT EXISTS (
    SELECT 1
    FROM assignments AS a
    WHERE a.employee_id = e.employee_id
)
ORDER BY e.full_name;
```

- `EXISTS` asks a yes/no question for each department: *is there at least one employee row with this department_id?* Marketing has none, so it is left out; seven departments stay.
- `NOT EXISTS` answers Hana's question: **who is on no project at all?** It returns 8 people. It is a **correlated** subquery: the inner query refers to `e.employee_id` from the current outer row.
- `EXISTS` only cares whether a row exists. It never returns a value from the subquery, so a `NULL` list cannot poison it. `SELECT 1` is just a habit; the `1` is not returned.

### Step 4 — `UNION`, `UNION ALL` and `INTERSECT`

```sql
-- file: 04_union_intersect.sql
-- Day 19 / step 4: UNION, UNION ALL and INTERSECT combine two result sets

-- people on Moonlit Harbor OR Paper Kites: UNION removes duplicates (7 people)
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Moonlit Harbor'
UNION
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Paper Kites'
ORDER BY full_name;

-- UNION ALL keeps both copies: 9 rows, because Hana and Marek work on both games
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Moonlit Harbor'
UNION ALL
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Paper Kites'
ORDER BY full_name;

-- INTERSECT keeps only people in BOTH lists: Hana Kim and Marek Nowak
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Moonlit Harbor'
INTERSECT
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Paper Kites'
ORDER BY full_name;
```

- Each branch is a normal query that returns one column, `full_name`. `ORDER BY` is written once at the end and sorts the combined result.
- `UNION` returns **7** people: everyone on at least one game, each name once.
- `UNION ALL` returns **9** rows: Hana and Marek work on both games, so they appear twice.
- `INTERSECT` returns only **Hana Kim and Marek Nowak**, the two people on both games.

### Step 5 — `EXCEPT`

```sql
-- file: 05_except.sql
-- Day 19 / step 5: EXCEPT subtracts one result set from another

-- all employees EXCEPT the people who have an assignment = who is on no project?
SELECT full_name
FROM employees
EXCEPT
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
ORDER BY full_name;
```

- `EXCEPT` subtracts the people who appear in `assignments` from the list of all employees. The result is the same **8** people as `NOT EXISTS` on Day 19 and the anti-join on Day 17.
- There are now three ways to ask "who has no partner?": `LEFT JOIN … IS NULL`, `NOT EXISTS`, and `EXCEPT`. All three are correct here. `NOT IN` is the one to avoid when the subquery column can be NULL.
- Set operations compare whole rows as sets, so duplicates disappear unless you write `ALL`.

---

## 🚫 Three traps that fail or surprise *(on purpose)*

`NOT IN` with a `NULL` in the list:

```sql
SELECT full_name
FROM employees
WHERE employee_id NOT IN (SELECT manager_id FROM employees)
ORDER BY full_name;
```

- No error message — just **zero rows**. Emre's `manager_id` is NULL, so `employee_id <> NULL` is unknown for every employee and `WHERE` keeps only true rows. Use `NOT EXISTS`, `EXCEPT`, or exclude NULLs in the subquery.

A scalar subquery that returns many rows:

```sql
SELECT full_name, salary
FROM employees
WHERE salary > (SELECT salary FROM employees)
ORDER BY full_name;
```

- PostgreSQL refuses: *more than one row returned by a subquery used as an expression*. After `>` SQL needs one value, so use `avg(salary)` or add a condition that leaves exactly one row.

Set operations with different numbers of columns:

```sql
SELECT full_name FROM employees
EXCEPT
SELECT employee_id, full_name FROM employees;
```

- PostgreSQL refuses: *each EXCEPT query must have the same number of columns*. `UNION`, `INTERSECT` and `EXCEPT` line up columns by position; both sides must have the same shape.

---

## 🔍 Something is missing — on purpose

Emre looks at the long query for "who is on no project at all?" and at the manager chain from Day 17. Two questions remain: can we give a long query a **name** and reuse it instead of repeating it? And can a query walk **up or down a hierarchy** — not just one manager, but the whole chain from Emre to the newest intern?

That is **Day 20**: common table expressions (`WITH`) and recursive CTEs.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. Why does <code>WHERE salary &gt; (SELECT salary FROM employees)</code> fail?</summary>

The inner query returns many rows, but a scalar subquery must return one value. Use an aggregate such as <code>(SELECT avg(salary) FROM employees)</code> or add a condition that leaves one row.
</details>

<details>
<summary>2. <code>employee_id NOT IN (SELECT manager_id FROM employees)</code> returns no rows at all. Why?</summary>

The <code>manager_id</code> list contains NULL (Emre's). <code>x NOT IN (..., NULL)</code> is never true: <code>x &lt;&gt; NULL</code> is unknown. Exclude NULL in the subquery, or use <code>NOT EXISTS</code> / <code>EXCEPT</code>.
</details>

<details>
<summary>3. Two queries list the people on Moonlit Harbor and the people on Paper Kites. What is the difference between <code>UNION</code> and <code>UNION ALL</code>?</summary>

<code>UNION</code> removes duplicate rows, so it returns 7 people. <code>UNION ALL</code> keeps both copies, so Hana and Marek appear twice and it returns 9 rows.
</details>

<details>
<summary>4. In step 4, which people does <code>INTERSECT</code> return?</summary>

Only Hana Kim and Marek Nowak, because they are the two people who appear in both result sets.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Hana:** Give me the list as a table I can keep: everyone who is on no project at all, with the department they work in.

Run all the steps first, then:

1. Create a table `no_project` with the columns `full_name` and `department_name`.
2. It must hold **exactly the 8 employees who have no assignment**, each person once.
3. The department names must be real names such as `QA`, not ids.

<details>
<summary>Hints</summary>

1. Start from `employees` and use `WHERE NOT EXISTS (SELECT 1 FROM assignments AS a WHERE a.employee_id = e.employee_id)`.
2. Join `departments` to get `department_name`.
3. `CREATE TABLE no_project AS SELECT …` creates the table from the query.
</details>

<div data-widget="checks">

*On the website, **Check my work** shows which of these tasks are done.*

</div>

---

<details>
<summary>💻 Run it on your computer (optional)</summary>

The website runs a real PostgreSQL inside your browser, so you need nothing installed.
If you want your own server and have never used Docker, start with [Appendix A](../../appendix/a-docker/README.md). Then run the files in order — Bash / Git Bash:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day19-subqueries-and-set-operations/01_scalar_subquery.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day19-subqueries-and-set-operations/01_scalar_subquery.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `05_…`. (Run Days 1 to 18 first.)
</details>

---

**Vocabulary:** subquery · scalar subquery · correlated subquery · `IN` / `NOT IN` · `EXISTS` / `NOT EXISTS` · `UNION` · `UNION ALL` · `INTERSECT` · `EXCEPT`

**Next:** Day 20 — naming a query and walking a hierarchy: CTEs and recursive CTEs.
