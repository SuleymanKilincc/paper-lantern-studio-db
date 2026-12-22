# Day 20 — CTEs and recursive CTEs: the hierarchy from Emre down

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to give a query a name with `WITH` (a **CTE**), and how a **recursive CTE** walks the manager hierarchy from Emre down to the newest hire — and back up a single chain.

**Code today:** four steps and three errors on purpose.

---

## 🔁 Remember Days 17, 18 and 19

- Day 17: `employees.manager_id` points back at `employees.employee_id`: one table plays two roles.
- Day 18: `GROUP BY` can summarize a result into one row per group.
- Day 19: a subquery is a query inside another query. Today we give a subquery a **name**.

---

## 📖 The story

The studio now has three levels of people, and Emre wants to see the whole shape at once.

> **Emre:** I want to see the studio as one tree, from me down to every new hire. Not just "who is my manager" — the whole path.
>
> **Hana:** And how deep are we? How many people are two steps away from you?
>
> **Marek:** A query that calls itself? That sounds like a bug, not a feature.
>
> **Emre:** It is not a loop that never ends. Start with the person at the top. Then add everyone whose manager is already in the result. When a round finds nobody new, it stops.
>
> **Priya:** And before that query grows too long, can we give the pieces names?
>
> **Emre:** Yes: `WITH`. The name lives for that one statement.

---

## 🧠 A named query, and a query that walks a tree

![The manager hierarchy from Emre down to level 2](org-tree.svg)

A **CTE** (common table expression) is a query written after `WITH` and used like a table in the statement that follows. It is not stored in the database; it disappears when that statement finishes.

A **recursive CTE** has two parts joined by `UNION ALL`:

1. the **anchor**: the starting rows (here, Emre, the only person with no manager);
2. the **recursive member**: a query that refers back to the CTE and adds the next level (everyone whose manager was found in the previous round).

The database repeats the recursive member until it produces no new rows.

---

## 🛠️ The steps

### Step 1 — `WITH` gives a query a name

```sql
-- file: 01_cte.sql
-- Day 20 / step 1: WITH gives a query a name; the name lives for one statement
WITH dept_payroll AS (
    SELECT d.department_name,
           count(e.employee_id) AS people,
           sum(e.salary)        AS known_payroll
    FROM departments AS d
    LEFT JOIN employees AS e ON e.department_id = d.department_id
    GROUP BY d.department_name
)
SELECT department_name, people, known_payroll
FROM dept_payroll
WHERE people >= 3
ORDER BY known_payroll DESC NULLS LAST, department_name;
```

- `dept_payroll` is the Day 18 report with a name. The `SELECT` after it reads from that name as if it were a table.
- The result has the three departments with at least three people, sorted by known payroll: QA (`10600`), Art (`6200`) and Programming (`5800`).
- The name exists only for this single statement. A later query cannot see `dept_payroll`; that is one of the errors below.

### Step 2 — the recursive org chart

```sql
-- file: 02_recursive_org_chart.sql
-- Day 20 / step 2: a recursive CTE starts at the top and walks down the hierarchy
WITH RECURSIVE org AS (
    -- anchor: the one person with no manager (level 0)
    SELECT employee_id, full_name, manager_id,
           0 AS level,
           full_name::text AS path
    FROM employees
    WHERE manager_id IS NULL

    UNION ALL

    -- recursive member: everyone whose manager is already in org
    SELECT e.employee_id, e.full_name, e.manager_id,
           o.level + 1,
           o.path || ' > ' || e.full_name
    FROM employees AS e
    JOIN org AS o ON e.manager_id = o.employee_id
)
SELECT level,
       repeat('  ', level) || full_name AS person,
       path
FROM org
ORDER BY path;
```

- The **anchor** finds Emre, the only employee with `manager_id IS NULL`, at `level = 0`. His `path` starts as just his name.
- The **recursive member** joins `employees` to `org` on `e.manager_id = o.employee_id`: it finds everyone whose manager is already in the result. It adds 1 to `level` and appends the name to `path`.
- It returns all **15** people: 1 at level 0, 8 direct reports at level 1, and 6 people at level 2. `repeat('  ', level)` indents each level so the tree is readable.
- Sorting by `path` keeps each manager's branch together, even though there is no fixed order in `employees`.

### Step 3 — the same pattern upwards

```sql
-- file: 03_manager_chain.sql
-- Day 20 / step 3: the same pattern upwards: start at one person and follow manager_id to the top
WITH RECURSIVE chain AS (
    -- anchor: the person we start from
    SELECT employee_id, full_name, manager_id, 0 AS steps_up
    FROM employees
    WHERE full_name = 'Tomas Novak'

    UNION ALL

    -- recursive member: the manager of the person we reached in the previous step
    SELECT m.employee_id, m.full_name, m.manager_id, c.steps_up + 1
    FROM employees AS m
    JOIN chain AS c ON m.employee_id = c.manager_id
)
SELECT steps_up, full_name
FROM chain
ORDER BY steps_up;
```

- The anchor is now **one person**: Tomas Novak. The recursive member joins `employees` as `m` (the manager) to the rows already found, using `m.employee_id = c.manager_id`.
- It climbs Tomas → Priya → Emre and stops: Emre's `manager_id` is `NULL`, which matches no employee.
- Three rows with `steps_up` 0, 1 and 2. The same recursive pattern works in either direction; only the join and the starting row change.
- The walk ends because it reaches a `NULL`. If two people were each other's manager (the `CHECK` of Day 17 cannot prevent that), walking up from either of them would never stop. Real hierarchies need a guard against such circles.

### Step 4 — use the hierarchy like a table

```sql
-- file: 04_levels_and_teams.sql
-- Day 20 / step 4: use the recursive result like a table and summarize it with GROUP BY
WITH RECURSIVE org AS (
    SELECT employee_id, full_name, 0 AS level
    FROM employees
    WHERE manager_id IS NULL

    UNION ALL

    SELECT e.employee_id, e.full_name, o.level + 1
    FROM employees AS e
    JOIN org AS o ON e.manager_id = o.employee_id
)
SELECT level, count(*) AS people
FROM org
GROUP BY level
ORDER BY level;
```

- The recursive query produces a normal result set, so the outer query can `GROUP BY level` just like any other table.
- The answer is 1 person at level 0, 8 at level 1 and 6 at level 2. Hana can now see how deep the studio is at a glance.

---

## 🚫 Three statements that fail *(on purpose)*

A recursive query written with `WITH` instead of `WITH RECURSIVE`:

```sql
WITH org AS (
    SELECT employee_id, full_name, manager_id, 0 AS level
    FROM employees
    WHERE manager_id IS NULL
    UNION ALL
    SELECT e.employee_id, e.full_name, e.manager_id, o.level + 1
    FROM employees AS e
    JOIN org AS o ON e.manager_id = o.employee_id
)
SELECT * FROM org;
```

- PostgreSQL says: *relation "org" does not exist* and hints to use `WITH RECURSIVE`. Without `RECURSIVE`, a CTE cannot refer to itself; the name `org` is not visible inside its own definition.

A recursive reference inside the anchor:

```sql
WITH RECURSIVE org AS (
    SELECT e.employee_id, e.full_name, 0 AS level
    FROM employees AS e
    JOIN org AS o ON e.manager_id = o.employee_id
    UNION ALL
    SELECT e.employee_id, e.full_name, o.level + 1
    FROM employees AS e
    JOIN org AS o ON e.manager_id = o.employee_id
)
SELECT * FROM org;
```

- PostgreSQL refuses: *recursive reference to query "org" must not appear within its non-recursive term*. The anchor must be able to start without reading the CTE; only the part after `UNION ALL` may refer back to it.

Using a CTE name in a later statement:

```sql
SELECT * FROM dept_payroll ORDER BY department_name;
```

- PostgreSQL says: *relation "dept_payroll" does not exist*. The CTE was not a stored table; its name lived only for the one statement that followed `WITH`.

---

## 🔍 Something is missing — on purpose

The next day is the **hiring wave**, and management wants a quarterly report by tomorrow: rank people inside each department, number rows, compare each row with the previous one, and show a running total — **without collapsing the rows into groups**.

`GROUP BY` cannot do that: it turns many rows into one. We need a way to calculate across a set of rows while keeping every row visible. That is **Day 21**: window functions, `RANK`, `ROW_NUMBER`, `LAG` and running totals.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. How long does the name <code>dept_payroll</code> from a <code>WITH</code> clause exist?</summary>

Only for the single statement that follows <code>WITH</code>. A CTE is a temporary named query, not a stored table.
</details>

<details>
<summary>2. In a recursive CTE, what are the two parts joined by <code>UNION ALL</code>?</summary>

The anchor (starting rows) and the recursive member that refers back to the CTE to produce the next level. The anchor produces the first rows; the recursive member joins them to <code>employees</code> until no new rows appear.
</details>

<details>
<summary>3. Why does the org chart query use <code>UNION ALL</code> and not <code>UNION</code>?</summary>

Every round finds new people, so there are no duplicates to remove. <code>UNION ALL</code> adds the rows as they are; <code>UNION</code> is also allowed in a recursive CTE, but it would spend work looking for repeated rows that do not exist.
</details>

<details>
<summary>4. In the recursive org chart, which rows have <code>level = 2</code>?</summary>

The six people who report to someone who reports to Emre: Deniz, Sofia, Lucas, Chloe, Tomas and Yuki. Emre is level 0 and his eight direct reports are level 1.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Emre:** Put the whole hierarchy into one table for me: every person, their manager's name, and how many steps they are from me.

Run all the steps first, then:

1. Create a table `org_levels` with the columns `full_name`, `manager` and `level`.
2. It must hold **every** employee exactly once.
3. Write the manager's **name**, not the id. For the person at the top, `manager` is `NULL`. Emre is level 0, his direct reports are level 1, and everyone else is level 2.

<details>
<summary>Hints</summary>

1. Start with the recursive CTE from step 2, but keep `manager_id` in the CTE too.
2. After the recursive CTE, `LEFT JOIN employees AS m ON m.employee_id = o.manager_id` to turn the manager id into a name.
3. `CREATE TABLE org_levels AS WITH RECURSIVE org AS (…) SELECT …` creates the table from the query.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day20-cte-and-recursive-cte/01_cte.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day20-cte-and-recursive-cte/01_cte.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `04_…`. (Run Days 1 to 19 first.)
</details>

---

**Vocabulary:** CTE (common table expression) · `WITH` · recursive CTE · `WITH RECURSIVE` · anchor · recursive member · `UNION ALL` · level and path

**Next:** Day 21 — window functions: `RANK`, `ROW_NUMBER`, `LAG` and running totals.
