# Day 21 — 🔥 Hiring wave 3: window functions and a report by tomorrow

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how **window functions** calculate over a group of rows while keeping every row: `OVER`, `PARTITION BY`, `rank`, `dense_rank`, `row_number`, running totals and `lag`. And you will use everything from Week 3 under time pressure.

**Code today:** eight steps and three errors on purpose.

---

## 🔁 Remember Days 14, 17, 18 and 20

- Day 14: a join silently drops rows, so count after every import.
- Day 17: a condition in `ON` keeps the empty departments; the same condition in `WHERE` loses them.
- Day 18: `GROUP BY` turns many rows into one row per group.
- Day 20: `WITH` gives a query a name, so another query can filter its result.

---

## 📖 The story

The end of March. The publisher wants the quarterly report, and eight new people start in the same quarter.

> **Marek:** Good news: eight newcomers! Bad news: the publisher wants the quarterly report by tomorrow. Who joined, in which department, and how does their pay compare?
>
> **Emre:** First the newcomers go into the database. Then the report.
>
> **Priya:** And count them after the import. You know why.
>
> **Hana:** For each person I want to see their own row *and* the number for their department next to it. Can `GROUP BY` do that?
>
> **Emre:** No. `GROUP BY` folds people into one row. We need something that looks at a group and leaves the rows alone.

---

## 🧠 A window: look at the group, keep the row

![GROUP BY returns one row per group; OVER keeps every row](window-vs-group.svg)

A **window function** is written with `OVER (…)`. Inside it:

- `PARTITION BY` says **which rows belong together** (like a group, but nothing is folded);
- `ORDER BY` says **in what order** they stand, which matters for ranking, running totals and `lag`.

---

## 🛠️ The steps

### Step 1 — new job titles

```sql
-- file: 01_new_jobs.sql
-- Day 21 / step 1: hiring wave 3 brings three job titles the studio did not have
INSERT INTO jobs (job_title)
VALUES ('Data Analyst'), ('Database Engineer'), ('Marketing Specialist')
ON CONFLICT (job_title) DO NOTHING;

SELECT job_title FROM jobs ORDER BY job_title;
```

- `ON CONFLICT DO NOTHING` from Day 14: running this twice adds nothing.

### Step 2 — the hiring wave

```sql
-- file: 02_hiring_wave.sql
-- Day 21 / step 2: eight newcomers, written with names and turned into ids by joins
WITH newcomers (full_name, hired_on, department_name, job_title, manager_name, salary) AS (
    VALUES
        ('Omar Haddad',    DATE '2027-02-01', 'Finance',     'Accountant',           'Ingrid Johansson', 4000),
        ('Zeynep Sahin',   DATE '2027-02-01', 'Production',  'Data Analyst',         'Amara Okafor',     3600),
        ('Nadia Rossi',    DATE '2027-02-08', 'Marketing',   'Marketing Specialist', 'Emre Aksoy',       3000),
        ('Burak Celik',    DATE '2027-02-15', 'Programming', 'Database Engineer',    'Emre Aksoy',       4400),
        ('Arjun Mehta',    DATE '2027-03-01', 'Programming', 'Programmer',           'Mateus Silva',     3000),
        ('Elena Popescu',  DATE '2027-03-01', 'Art',         'Artist',               'Hana Kim',         3300),
        ('Kofi Mensah',    DATE '2027-03-15', 'Audio',       'Sound Designer',       'Lucas Moreau',     3100),
        ('Sara Lindqvist', DATE '2027-03-15', 'QA',          'QA Tester',            'Priya Raman',      2300)
)
INSERT INTO employees (full_name, hired_on, department_id, job_id, manager_id, salary, work_email)
SELECT n.full_name, n.hired_on, d.department_id, j.job_id, m.employee_id, n.salary,
       lower(replace(n.full_name, ' ', '.')) || '@paperlantern.example'
FROM newcomers   AS n
JOIN departments AS d ON d.department_name = n.department_name
JOIN jobs        AS j ON j.job_title       = n.job_title
JOIN employees   AS m ON m.full_name       = n.manager_name
ORDER BY n.hired_on, n.full_name;

-- a join drops rows without a word (Day 14), so count: 15 before + 8 = 23
SELECT count(*) AS people, count(salary) AS known_salaries FROM employees;
```

- The list is written the way HR would say it: with **names**. Joins turn the names into ids, so nobody types a department number by hand.
- The last query is the check: 15 + 8 = **23**. If one name had been misspelled, the inner join would have dropped that person without any error.

> **Zeynep:** Hello! I am Zeynep, the new data analyst. I already have a question for this table.
>
> **Priya:** You will fit in.

### Step 3 — newcomers per department

```sql
-- file: 03_newcomers_per_department.sql
-- Day 21 / step 3: who joined in the first quarter of 2027, department by department?
SELECT d.department_name,
       count(e.employee_id) AS newcomers
FROM departments AS d
LEFT JOIN employees AS e
       ON e.department_id = d.department_id
      AND e.hired_on >= DATE '2027-01-01'
      AND e.hired_on <  DATE '2027-04-01'
GROUP BY d.department_name
ORDER BY newcomers DESC, d.department_name;
```

- The quarter is written as `>= '2027-01-01'` and `< '2027-04-01'`: the start is included, the next quarter's first day is not.
- The dates are in `ON`, so **Game Design stays** with 0. In `WHERE`, it would disappear.

### Step 4 — keep the rows

```sql
-- file: 04_keep_the_rows.sql
-- Day 21 / step 4: OVER computes over a group of rows without folding them into one
SELECT e.full_name,
       d.department_name,
       e.salary,
       count(*)      OVER (PARTITION BY e.department_id) AS people_in_department,
       max(e.salary) OVER (PARTITION BY e.department_id) AS top_salary_there
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE d.department_name IN ('Art', 'Programming')
ORDER BY d.department_name, e.full_name;
```

- Nine people, nine rows. `count(*) OVER (PARTITION BY e.department_id)` writes the size of the department next to each person.
- `max(e.salary) OVER (…)` does the same with the highest **known** salary.

### Step 5 — ranking and ties

```sql
-- file: 05_rank.sql
-- Day 21 / step 5: three ways to number rows, and what each does with a tie
SELECT d.department_name,
       e.full_name,
       e.salary,
       row_number() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC, e.full_name) AS row_no,
       rank()       OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS rank,
       dense_rank() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS dense_rank
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE d.department_name IN ('Art', 'QA')
ORDER BY d.department_name, e.salary DESC, e.full_name;
```

- `row_number` gives every row its own number; with a tie it needs a tie-breaker (here the name).
- `rank` gives equal rows the same number and then **skips**: 2, 2, 4.
- `dense_rank` gives equal rows the same number and does **not** skip: 2, 2, 3.
- Look at Art: Hana is "number 1", although Hana has no salary. `DESC` puts NULL first. Step 8 fixes this.

### Step 6 — running totals

```sql
-- file: 06_running_total.sql
-- Day 21 / step 6: running totals

-- the quarterly report: hires per month, and the total so far
SELECT to_char(hired_on, 'YYYY-MM') AS month,
       count(*)                     AS hired,
       sum(count(*)) OVER (ORDER BY to_char(hired_on, 'YYYY-MM')) AS hired_so_far
FROM employees
WHERE hired_on >= DATE '2027-01-01' AND hired_on < DATE '2027-04-01'
GROUP BY to_char(hired_on, 'YYYY-MM')
ORDER BY month;

-- a surprise: rows with the same date are "peers" and get the same running count
SELECT full_name,
       hired_on,
       count(*) OVER (ORDER BY hired_on)              AS counted_by_date,
       count(*) OVER (ORDER BY hired_on, employee_id) AS counted_one_by_one
FROM employees
WHERE hired_on >= DATE '2027-01-01' AND hired_on < DATE '2027-02-01'
ORDER BY hired_on, employee_id;
```

- `sum(count(*)) OVER (ORDER BY …)` adds up the monthly counts from the first month to the current one: 4, 8, 12.
- The second query shows a surprise. With `ORDER BY hired_on` alone, people hired on the **same day** are *peers*: each of them gets the count of the whole day (2, 2, 4, 4). Add a tie-breaker to count one by one.

### Step 7 — `lag`: the row before

```sql
-- file: 07_lag.sql
-- Day 21 / step 7: LAG looks at the previous row; here, days between one hire and the next
SELECT full_name,
       hired_on,
       lag(full_name) OVER (ORDER BY hired_on, full_name) AS previous_hire,
       hired_on - lag(hired_on) OVER (ORDER BY hired_on, full_name) AS days_since_previous
FROM employees
WHERE hired_on >= DATE '2027-01-01'
ORDER BY hired_on, full_name;
```

- `lag(x)` returns `x` from the previous row in the window's order; the first row has no previous one, so it gets NULL. `lead` looks at the next row.
- Subtracting two dates gives a number of days.

### Step 8 — the best paid per department

```sql
-- file: 08_top_per_department.sql
-- Day 21 / step 8: the best paid person of each department (a window result is filtered one level up)

-- the naive version: NULL sorts first in DESC, so people with no salary "win"
WITH ranked AS (
    SELECT d.department_name, e.full_name, e.salary,
           rank() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS place
    FROM employees AS e
    JOIN departments AS d ON d.department_id = e.department_id
)
SELECT department_name, full_name, salary
FROM ranked
WHERE place = 1
ORDER BY department_name, full_name;

-- the honest version
WITH ranked AS (
    SELECT d.department_name, e.full_name, e.salary,
           rank() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC NULLS LAST) AS place
    FROM employees AS e
    JOIN departments AS d ON d.department_id = e.department_id
)
SELECT department_name, full_name, salary
FROM ranked
WHERE place = 1
ORDER BY department_name, full_name;
```

- A window function is computed **after** `WHERE`, so we compute it in a CTE and filter one level up.
- The first answer says the best paid people in Art, Game Design and Programming are exactly the ones with **no salary**. `NULLS LAST` gives the real answer.
- Art and Audio each have two winners: `rank` keeps ties. If the report must show exactly one person, use `row_number` and decide the tie-breaker openly.

---

## 🚫 Three queries that fail *(on purpose)*

A window function in `WHERE`:

```sql
SELECT full_name
FROM employees
WHERE rank() OVER (ORDER BY salary DESC) <= 3;
```

- *window functions are not allowed in WHERE*. The window is computed after the rows are chosen. Use a CTE, as in step 8.

A ranking function without a window:

```sql
SELECT full_name, rank() FROM employees;
```

- *window function rank requires an OVER clause*. A rank means nothing without "among whom, in what order".

Mixing a group with a single row:

```sql
SELECT d.department_name, e.full_name, count(*) OVER (PARTITION BY e.department_id)
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
GROUP BY d.department_name;
```

- `OVER` does not group. Once you write `GROUP BY`, the Day 18 rule is back: every column must be grouped or aggregated. Remove the `GROUP BY`.

---

## 🔍 Something is missing — on purpose

The report is on time. Then Ingrid says: "Marketing has newcomers now. Move 10 000 from Programming's budget to Marketing." Two updates. What if the computer stops **between** them? Money leaves one department and never arrives. That is **Day 22**: transactions. **Week 4 begins.**

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. What is the difference between <code>GROUP BY</code> and <code>PARTITION BY</code>?</summary>

`GROUP BY` returns one row per group. `PARTITION BY` only says which rows belong together; every row stays.
</details>

<details>
<summary>2. Two people share the second highest salary. What number does the next person get with <code>rank</code>, and with <code>dense_rank</code>?</summary>

4 with `rank` (it skips), 3 with `dense_rank` (it does not).
</details>

<details>
<summary>3. Why can a window function not be used in <code>WHERE</code>?</summary>

`WHERE` chooses the rows first; the window is computed over the chosen rows afterwards. Compute it in a CTE or subquery and filter outside.
</details>

<details>
<summary>4. With <code>count(*) OVER (ORDER BY hired_on)</code>, two people hired on the same day both show 2. Why?</summary>

Rows with the same value in `ORDER BY` are peers, and the running result includes all peers. Add a tie-breaker column.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Ingrid:** For the report I also want each salary compared with the best one in its department: the place of the person, and how much is missing to the top.

Run all the steps first, then:

1. Create a table `pay_ranking` with the columns `department_name`, `full_name`, `salary`, `place` and `below_top`.
2. Include only people whose salary is known.
3. `place` is the position inside the department, best salary = 1, ties share a place and no place is skipped. `below_top` is the department's highest salary minus the person's salary.

<details>
<summary>Hints</summary>

1. `CREATE TABLE pay_ranking AS SELECT … FROM employees JOIN departments …`
2. `WHERE e.salary IS NOT NULL`.
3. "No place is skipped" names one of the three ranking functions. For `below_top`, `max(e.salary) OVER (PARTITION BY e.department_id) - e.salary`.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day21-window-functions/01_new_jobs.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day21-window-functions/01_new_jobs.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `08_…`. (Run Days 1 to 20 first.)
</details>

---

**Vocabulary:** window function · `OVER` · `PARTITION BY` · `row_number` · `rank` · `dense_rank` · running total · peers · `lag` / `lead`

**Next:** Day 22 — transactions and ACID: all of it, or none of it.
