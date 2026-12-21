# Day 18 — GROUP BY and HAVING: headcount and payroll per department

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to turn many rows into **one row per group** with `GROUP BY`, why `COUNT(*)` and `COUNT(column)` give different answers, how `SUM` and `AVG` treat `NULL`, and how `HAVING` filters whole groups.

**Code today:** five steps and three errors on purpose.

---

## 🔁 Remember Days 6, 15 and 17

- Day 6: you already counted people per job title once. That was a first taste of `GROUP BY`; today we use it properly.
- Day 15: `NULL` means **unknown**, not zero. `COALESCE` can replace it, but pretending it is zero changes sums and averages.
- Day 17: a `LEFT JOIN` keeps rows with no partner, such as a department with no employees.

---

## 📖 The story

The next hiring wave is coming, and Ingrid wants the numbers before it starts.

> **Ingrid:** I need one line per department: how many people work there, and what the month costs.
>
> **Marek:** Easy. List everyone and add them up with a calculator.
>
> **Hana:** I want to *see* it in one table. One row per department.
>
> **Emre:** Then we stop listing single rows. We let the database put people into groups with `GROUP BY`.
>
> **Priya:** And Marketing? Nobody works there. Last time a join quietly lost it.
>
> **Ingrid:** And remember the three founders have no salary yet. An unknown salary is not zero.

---

## 🧠 Many rows become one row per group

![Rows grouped by department, with one aggregate row per group](group-by.svg)

An **aggregate function** takes many values and returns one value: `count(*)`, `count(column)`, `sum(column)`, `avg(column)`, `min(column)`, `max(column)`.

Without `GROUP BY`, an aggregate turns the **whole table** into one row. With `GROUP BY department_name`, PostgreSQL makes one group for each department and calculates the aggregate **once per group**.

The order matters: `WHERE` filters single rows **before** grouping, then `GROUP BY` makes the groups, then `HAVING` filters whole groups.

---

## 🛠️ The steps

### Step 1 — one row per department

```sql
-- file: 01_group_by.sql
-- Day 18 / step 1: GROUP BY turns many rows into one row per group

-- how many people work in each department? (one result row per department)
SELECT d.department_name, count(*) AS people
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
GROUP BY d.department_name
ORDER BY d.department_name;

-- the same idea inside one table: how many people hold each job?
SELECT j.job_title, count(*) AS people
FROM employees AS e
JOIN jobs AS j ON j.job_id = e.job_id
GROUP BY j.job_title
ORDER BY j.job_title;
```

- `GROUP BY d.department_name` puts all people from the same department into one group and returns one row for it.
- The first result has **seven** rows, not fifteen. Each count is the number of employee rows inside that group.
- The second query groups inside one table: one row per job title. That is the same idea you met on Day 6.

### Step 2 — `COUNT(*)` or `COUNT(column)`?

```sql
-- file: 02_count_star_vs_column.sql
-- Day 18 / step 2: count(*) counts rows; count(column) counts known values only

-- start from departments and keep the empty ones with LEFT JOIN (Day 17)
SELECT d.department_name,
       count(*)            AS rows_after_join,
       count(e.employee_id) AS people,
       count(e.salary)     AS known_salaries
FROM departments AS d
LEFT JOIN employees AS e ON e.department_id = d.department_id
GROUP BY d.department_name
ORDER BY d.department_name;
```

- We start from `departments` and use `LEFT JOIN`, so **Marketing stays** even though nobody works there.
- Marketing has `rows_after_join = 1` because the left join creates one row with `NULL` employee columns. `COUNT(*)` counts that row; `COUNT(e.employee_id)` sees the `NULL` key and returns **0**. Use `COUNT(e.employee_id)` to count people after an outer join.
- `COUNT(e.salary)` counts only **known** salaries. Game Design has two people but only one known salary; the first three columns show that difference at a glance.

### Step 3 — sums, averages and NULL

```sql
-- file: 03_sum_avg_and_nulls.sql
-- Day 18 / step 3: sums and averages ignore NULL; count(salary) tells us how many values were used

SELECT d.department_name,
       count(e.employee_id)                       AS people,
       count(e.salary)                            AS known_salaries,
       count(e.employee_id) - count(e.salary)     AS unknown_salaries,
       sum(e.salary)                              AS known_payroll,
       round(avg(e.salary), 2)                    AS average_known,
       min(e.salary)                              AS lowest_known,
       max(e.salary)                              AS highest_known
FROM departments AS d
LEFT JOIN employees AS e ON e.department_id = d.department_id
GROUP BY d.department_name
ORDER BY d.department_name;
```

- `SUM`, `AVG`, `MIN` and `MAX` **ignore NULL**. They use only the known salaries, and `count(e.salary)` tells us how many values went into the calculation.
- Game Design: two people, one known salary, so `known_payroll = 4200`, `average_known = 4200.00`. Nothing is invented for Marek.
- Marketing has no employees, so its `SUM` is **NULL**, not 0. The same is true for a group whose only salary is unknown.
- Programming has three people but only two known salaries: `3000 + 2800 = 5800`, and the average is `5800 / 2 = 2900`, not `5800 / 3`.
- Across the whole studio: 15 people, 12 known salaries, 3 unknown, and a **known** payroll of `39300`. The other `3` salaries are missing, not zero.

### Step 4 — `WHERE` before groups, `HAVING` after

```sql
-- file: 04_where_before_having.sql
-- Day 18 / step 4: WHERE filters rows before grouping; HAVING filters whole groups after it

-- groups with at least three people (HAVING sees the result of count)
SELECT d.department_name, count(e.employee_id) AS people
FROM departments AS d
LEFT JOIN employees AS e ON e.department_id = d.department_id
GROUP BY d.department_name
HAVING count(e.employee_id) >= 3
ORDER BY people DESC, d.department_name;

-- both clauses together: first keep only known salaries, then keep groups paid 6000 or more
SELECT d.department_name,
       count(*)        AS paid_people,
       sum(e.salary)   AS known_payroll
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE e.salary IS NOT NULL
GROUP BY d.department_name
HAVING sum(e.salary) >= 6000
ORDER BY known_payroll DESC, d.department_name;
```

- The first query groups first and then asks `HAVING count(e.employee_id) >= 3`: QA (4), Art (3) and Programming (3) stay.
- The second query uses both clauses. `WHERE e.salary IS NOT NULL` removes the three unknown salaries **before** grouping, so `count(*)` counts paid people only.
- Then `HAVING sum(e.salary) >= 6000` keeps whole departments whose known payroll reaches 6000: QA (`10600`) and Art (`6200`). Programming (`5800`) is left out.
- You cannot write `WHERE count(*) > 2`: at that moment the groups do not exist yet. Conditions on an aggregate belong in `HAVING`.

### Step 5 — grouping by two columns

```sql
-- file: 05_group_by_two_columns.sql
-- Day 18 / step 5: group by a combination of columns: one row per department and job title
SELECT d.department_name, j.job_title, count(*) AS people
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
JOIN jobs        AS j ON j.job_id        = e.job_id
GROUP BY d.department_name, j.job_title
ORDER BY d.department_name, j.job_title;
```

- Now a group is a **combination** of department and job title: one row for every pair that really occurs.
- There are nine rows. Game Design appears twice because it has a Game Designer and a Programmer; QA appears twice (QA Lead and QA Tester); Programming has three Programmers.
- Every column in `SELECT` must either be in `GROUP BY` or be inside an aggregate. That rule is what the errors below are about.

---

## 🚫 Three statements that fail *(on purpose)*

A person's name next to a count, without grouping by that name:

```sql
SELECT d.department_name, e.full_name, count(*) AS people
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
GROUP BY d.department_name
ORDER BY d.department_name;
```

- PostgreSQL refuses: *column "e.full_name" must appear in the GROUP BY clause or be used in an aggregate function*. One department row cannot show a single person's name when the group has several people.

An aggregate in `WHERE`:

```sql
SELECT d.department_name, count(*) AS people
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE count(*) > 2
GROUP BY d.department_name;
```

- PostgreSQL refuses: *aggregate functions are not allowed in WHERE*. `WHERE` runs before grouping; use `HAVING` for a condition on a count.

A column in `HAVING` that is neither grouped nor aggregated:

```sql
SELECT d.department_name, count(*) AS people
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
GROUP BY d.department_name
HAVING e.salary > 3000;
```

- PostgreSQL refuses: *column "e.salary" must appear in the GROUP BY clause or be used in an aggregate function*. `HAVING` sees groups, not individual salaries; write `HAVING max(e.salary) > 3000` or `HAVING sum(e.salary) > 3000` if that is what you mean.

---

## 🔍 Something is missing — on purpose

Hana looks at the report and asks a new question: "*Is Programming's payroll above the average of the whole studio?*" To answer that, one query's result has to be used **inside another query**. `GROUP BY` can group rows, but it cannot compare a group with the result of a separate question about all rows.

That is **Day 19**: subqueries, `EXISTS`, the `NOT IN` + `NULL` trap, and set operations (`UNION`, `INTERSECT`, `EXCEPT`). It also answers the question left open on Day 17: **who is on no project at all?**

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. Game Design has two people, but <code>count(salary)</code> returns 1. Why?</summary>

The other salary is Marek's, and it is NULL. <code>count(*)</code> counts rows, but <code>count(salary)</code> counts only values that are not NULL.
</details>

<details>
<summary>2. Starting from <code>departments LEFT JOIN employees</code>, <code>count(*)</code> shows Marketing with 1 person even though nobody works there. What should you count instead?</summary>

<code>count(e.employee_id)</code>. The LEFT JOIN gives Marketing one row with NULL employee columns. <code>count(*)</code> counts that row; <code>count(e.employee_id)</code> ignores the NULL and returns 0.
</details>

<details>
<summary>3. Which sentence about <code>WHERE</code> and <code>HAVING</code> is true?</summary>

<code>WHERE</code> filters rows before grouping; <code>HAVING</code> filters groups after aggregation. That is why <code>WHERE count(*) &gt; 2</code> fails and <code>HAVING count(*) &gt; 2</code> works.
</details>

<details>
<summary>4. Programming has three people: two known salaries (3000 and 2800) and one NULL. What do <code>sum(salary)</code> and <code>avg(salary)</code> return?</summary>

<code>sum</code> returns 5800 (<code>3000 + 2800</code>) and <code>avg</code> returns 2900, because aggregates skip NULL and average over the 2 known values. <code>count(salary)</code> confirms that 2 values were used.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Ingrid:** Before the hiring wave I want one table I can open every Monday: every department, with its headcount, how many salaries are known, how many are still missing, and the known monthly payroll.

Run all the steps first, then:

1. Create a table `dept_report` with the columns `department_name`, `people`, `known_salaries`, `missing_salaries` and `payroll`.
2. It must hold **one row for every department**, including Marketing (zero people).
3. Keep unknown salaries truthful: if nobody in a department has a known salary, `payroll` must be `NULL`, not 0.

<details>
<summary>Hints</summary>

1. Start from `departments` and use `LEFT JOIN employees`, so empty departments stay.
2. Group by `d.department_name`.
3. `count(e.employee_id)` counts people, `count(e.salary)` counts known salaries, `count(e.employee_id) - count(e.salary)` counts missing ones, and `sum(e.salary)` is the known payroll.
4. `CREATE TABLE dept_report AS SELECT …` creates the table from the query. Give each expression an alias with `AS`.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day18-group-by-and-having/01_group_by.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day18-group-by-and-having/01_group_by.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `05_…`. (Run Days 1 to 17 first.)
</details>

---

**Vocabulary:** `GROUP BY` · aggregate function · `COUNT(*)` versus `COUNT(column)` · `SUM` · `AVG` · `MIN` · `MAX` · `HAVING`

**Next:** Day 19 — a query inside a query: subqueries, `EXISTS`, the `NOT IN` trap and set operations.
