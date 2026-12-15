# Day 15 — Filtering, sorting, CASE and the NULL traps

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to ask a table a *question* instead of listing everything: `WHERE`, `ORDER BY`, `LIMIT`, `LIKE`, `IN`, `BETWEEN`, how to put a label on every row with `CASE`, and the places where **NULL** makes a question quietly give the wrong answer. **Week 3 begins.**

**Code today:** seven steps and two errors on purpose.

---

## 🔁 Remember Days 2, 3 and 14

- Day 2: NULL means *unknown*; `= NULL` finds nothing, `IS NULL` does. (Today has more of that.)
- Day 3: `UPDATE … WHERE` changes only the rows you name.
- Day 14: an inner `JOIN` silently drops rows. Today we meet more things that *drop* rows without a word.

---

## 📖 The story

Monday, the first day of Week 3. For two weeks we only built tables. Now people want **answers**.

> **Marek:** The publisher's form asks for everyone's seniority. Just two words: junior or senior. Ten minutes, right?
>
> **Emre:** Junior or senior, judged by what?
>
> **Ingrid:** By pay grade. Senior means 3 500 a month or more. I have the salaries on a list, and I will give them to you.
>
> **Hana:** Before we label anyone, can we *look* at the list? Sort it, filter it?
>
> **Priya:** Also: the three founders have no salary yet.
>
> **Marek:** Empty means nobody, so they are junior. Done.
>
> **Emre:** Empty does not mean nobody. It means *nobody decided yet*. That is a different answer.

---

## 🛠️ The plan

1. Add Ingrid's salaries to the table.
2. Learn to **filter** (`WHERE`), **sort** and **limit** (`ORDER BY`, `LIMIT`).
3. See where NULL fools us.
4. Label everyone with `CASE`.

### Step 1 — the salaries

```sql
-- file: 01_add_salary.sql
-- Day 15 / step 1: Ingrid hands over the monthly salaries (the three founders have not decided theirs yet)
ALTER TABLE employees ADD COLUMN salary NUMERIC(10,2) CONSTRAINT salary_positive CHECK (salary > 0);

UPDATE employees SET salary = 4200 WHERE full_name = 'Kenji Watanabe';
UPDATE employees SET salary = 3300 WHERE full_name = 'Sofia Herrera';
UPDATE employees SET salary = 3100 WHERE full_name = 'Lucas Moreau';
UPDATE employees SET salary = 3900 WHERE full_name = 'Priya Raman';
UPDATE employees SET salary = 4600 WHERE full_name = 'Ingrid Johansson';
UPDATE employees SET salary = 4800 WHERE full_name = 'Amara Okafor';
UPDATE employees SET salary = 3000 WHERE full_name = 'Mateus Silva';
UPDATE employees SET salary = 2900 WHERE full_name = 'Deniz Yilmaz';
UPDATE employees SET salary = 2200 WHERE full_name = 'Tomas Novak';
UPDATE employees SET salary = 2300 WHERE full_name = 'Chloe Martin';
UPDATE employees SET salary = 2200 WHERE full_name = 'Yuki Tanaka';
UPDATE employees SET salary = 2800 WHERE full_name = 'Mina Park';

SELECT employee_id, full_name, hired_on, salary FROM employees ORDER BY employee_id;
```

- A new column starts out as NULL for everyone, and `UPDATE … WHERE` fills in the known salaries. The `CHECK` from Day 7 refuses a zero or negative salary.
- The three founders stay **NULL**: their salary is *not decided*, not zero.

### Step 2 — `WHERE`: keep only the rows that qualify

```sql
-- file: 02_filtering.sql
-- Day 15 / step 2: WHERE keeps only the rows for which the condition is true

-- a date is compared like a number (write it as DATE 'YYYY-MM-DD')
SELECT full_name, hired_on FROM employees WHERE hired_on >= DATE '2027-01-01' ORDER BY hired_on, full_name;

-- BETWEEN includes both ends
SELECT full_name, salary FROM employees WHERE salary BETWEEN 2800 AND 3300 ORDER BY salary;

-- IN is a short way to write several ORs (2 = Programming, 6 = QA)
SELECT full_name, department_id FROM employees WHERE department_id IN (2, 6) ORDER BY department_id, full_name;

-- LIKE matches a pattern: % is any number of characters, _ is exactly one; ILIKE ignores capitals
SELECT full_name FROM employees WHERE full_name LIKE 'M%' ORDER BY full_name;
SELECT full_name FROM employees WHERE full_name ILIKE '%ma%' ORDER BY full_name;
```

- `hired_on >= DATE '2027-01-01'` compares dates like numbers.
- `BETWEEN 2800 AND 3300` includes **both** ends.
- `IN (2, 6)` is a short way to write `= 2 OR = 6`. (Department *numbers* are not friendly. On Day 16 we will use their names.)
- `LIKE 'M%'`: `%` means any number of characters (even none), `_` means exactly one character. `ILIKE` does not care about capitals.
- `WHERE` keeps a row only if the condition is **true**. Remember this sentence; it is today's key.

### Step 3 — `AND` is stronger than `OR`

```sql
-- file: 03_and_or.sql
-- Day 15 / step 3: AND is stronger than OR (people in QA or Programming who earn at least 3000)

-- without parentheses: department 6, OR (department 2 AND salary >= 3000)
SELECT full_name, department_id, salary FROM employees
WHERE department_id = 6 OR department_id = 2 AND salary >= 3000
ORDER BY department_id, full_name;

-- with parentheses: what we meant
SELECT full_name, department_id, salary FROM employees
WHERE (department_id = 6 OR department_id = 2) AND salary >= 3000
ORDER BY department_id, full_name;
```

- Without parentheses the first query means: *all of department 6*, **or** *(department 2 and earning at least 3 000)*. Five rows, including three QA testers who earn less than 3 000.
- With parentheses we get what we meant: two rows. **When you mix `AND` and `OR`, always use parentheses.**

### Step 4 — sorting and limiting

```sql
-- file: 04_sorting_and_limit.sql
-- Day 15 / step 4: ORDER BY, NULLS LAST, LIMIT and OFFSET

-- "the top earners", written the obvious way
SELECT full_name, salary FROM employees ORDER BY salary DESC LIMIT 3;

-- in PostgreSQL NULL counts as the biggest value, so in a DESC order it comes first
SELECT full_name, salary FROM employees ORDER BY salary DESC NULLS LAST LIMIT 3;

-- the two newest hires, ties broken by name; then the next two (page 2)
SELECT full_name, hired_on FROM employees ORDER BY hired_on DESC, full_name LIMIT 2;
SELECT full_name, hired_on FROM employees ORDER BY hired_on DESC, full_name LIMIT 2 OFFSET 2;
```

- `ORDER BY salary DESC` sorts from the biggest. In PostgreSQL NULL counts as the **biggest** value, so the "top three earners" are the founders with no salary! `NULLS LAST` puts the unknown at the end.
- A second column in `ORDER BY` breaks ties (`hired_on DESC, full_name`). Without a tie-breaker, equal rows may come in any order.
- `LIMIT 2` takes the first two rows *of the sorted result*; `OFFSET 2` skips the first two (page 2). **`LIMIT` without `ORDER BY` returns "some" rows, not the first ones.**

---

## 🧭 The order PostgreSQL thinks in

![The order of a query: FROM, WHERE, SELECT, ORDER BY, LIMIT](query-order.svg)

We *write* `SELECT` first, but PostgreSQL does it in the order above. This explains an error that surprises everybody once *(fails on purpose)*:

```sql
SELECT full_name, salary * 12 AS yearly
FROM employees
WHERE yearly > 40000;
```

- `yearly` is born in the `SELECT` step, and `WHERE` runs *before* it. Repeat the calculation in `WHERE` (`WHERE salary * 12 > 40000`). `ORDER BY` runs after `SELECT`, so there the alias works.

---

## 🕳️ The NULL traps

### Step 5 — what "unknown" does to a question

```sql
-- file: 05_null_traps.sql
-- Day 15 / step 5: NULL traps (a missing salary is "unknown", and WHERE keeps only "true")

SELECT count(*) AS people FROM employees;

-- everybody who does not earn 3000? the people with an unknown salary are not in the answer
SELECT count(*) AS paid_something_else FROM employees WHERE salary <> 3000;

-- IS DISTINCT FROM treats NULL as a value that differs from 3000
SELECT count(*) AS really_not_3000 FROM employees WHERE salary IS DISTINCT FROM 3000;

-- how SQL reasons with "unknown": null, false, true, null, null
SELECT (NULL = NULL)           AS equal,
       (NULL AND false)        AS and_false,
       (NULL OR true)          AS or_true,
       NOT (NULL::boolean)     AS not_unknown,
       (3 > NULL)              AS bigger;

-- NOT IN with a NULL in the list: x <> 3000 AND x <> NULL is never true
SELECT count(*) AS not_in_result FROM employees WHERE salary NOT IN (3000, NULL);
```

- 15 people, but `salary <> 3000` counts only **11**. The one person who earns exactly 3 000 is out, as expected; the three with an unknown salary are out too, because "unknown is not 3000" is *unknown*, and `WHERE` wants *true*. `IS DISTINCT FROM` says: treat NULL as a value that is different from 3000. It finds 14.
- The little table shows how SQL reasons with three outcomes (true, false, **unknown**): `NULL = NULL` is unknown, `NULL AND false` is false (one false is enough), `NULL OR true` is true (one true is enough), `NOT unknown` is unknown.
- `NOT IN (3000, NULL)` returns **zero** rows: it means `<> 3000 AND <> NULL`, and the second part is never true. A single NULL in a `NOT IN` list silently empties the answer. (Day 19 meets this again with subqueries.)

### Step 6 — `COALESCE`

```sql
-- file: 06_coalesce.sql
-- Day 15 / step 6: COALESCE picks the first value that is not NULL

-- good use: what to SHOW when an e-mail address is missing
SELECT full_name, COALESCE(work_email, '(no e-mail yet)') AS email_to_show
FROM employees ORDER BY employee_id;

-- bad use: pretending "unknown" is zero changes the answer
SELECT round(avg(salary), 0)              AS average_of_the_known,
       round(avg(COALESCE(salary, 0)), 0) AS average_if_unknown_were_zero
FROM employees;
```

- `COALESCE(a, b, …)` returns the first value that is not NULL. Perfect for **what to show**: "(no e-mail yet)".
- Dangerous for **numbers**: pretending unknown is 0 pulls the average from 3 275 down to 2 620. `avg` (Day 18) quietly skips NULLs, which is the honest behaviour. `COALESCE` answers "what should I print?", never "what is true?".

---

## 🏷️ Marek's labels

### Step 7 — `CASE WHEN`

```sql
-- file: 07_case_labels.sql
-- Day 15 / step 7: CASE WHEN, "label everyone junior or senior"

-- Marek's version: senior from 3500, everybody else is junior
SELECT full_name, salary,
       CASE WHEN salary >= 3500 THEN 'senior' ELSE 'junior' END AS marek_label
FROM employees
ORDER BY salary DESC NULLS LAST, full_name;

-- our version: ask about the unknown first (CASE tries the branches from top to bottom)
SELECT full_name, salary,
       CASE WHEN salary IS NULL  THEN 'not decided'
            WHEN salary >= 3500  THEN 'senior'
            ELSE 'junior'
       END AS grade
FROM employees
ORDER BY salary DESC NULLS LAST, full_name;
```

- `CASE` goes through the branches **from top to bottom** and uses the first one that is true. No branch matches and no `ELSE`? You get NULL.
- Marek's version: Emre, Hana and Marek (the founders) are labelled **junior**. His `ELSE` caught the unknowns. In our version the first branch asks `IS NULL`, so they become **not decided**.
- The branches of a `CASE` must return the same kind of value. This fails on purpose:

```sql
SELECT full_name,
       CASE WHEN salary >= 3500 THEN 'senior' ELSE 0 END AS grade
FROM employees;
```

- PostgreSQL tries to make `'senior'` an integer, because of the `0`. Keep every branch the same type (text with text).

> **Priya:** Three founders "junior" on the publisher's form would have been a funny email.
>
> **Emre:** And a correct-looking query that is wrong. The honest labels are the ones that include "not decided".
>
> **Ingrid:** I will decide the founders' salaries next week. Then these labels change themselves.

---

## 🔍 Something is missing — on purpose

Look at step 2 again: `department_id IN (2, 6)`. Who remembers what number 6 is? The names live in another table, and the question "**who works on which game?**" needs *three* tables at once. **Day 16** teaches the `JOIN`.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. <code>WHERE salary &lt;&gt; 3000</code> — what happens to people whose salary is NULL?</summary>

They are not in the result. "Unknown is not 3000" is unknown, and `WHERE` keeps only rows where the condition is true. Use `IS DISTINCT FROM`, or add `OR salary IS NULL`.
</details>

<details>
<summary>2. <code>ORDER BY salary DESC LIMIT 3</code> returns three people with no salary. Why?</summary>

In PostgreSQL NULL counts as the biggest value, so it comes first in a descending sort. Write `ORDER BY salary DESC NULLS LAST`.
</details>

<details>
<summary>3. <code>salary NOT IN (3000, NULL)</code> returns no rows at all. Why?</summary>

It means `salary <> 3000 AND salary <> NULL`. The second part is unknown for every row, so the whole condition is never true.
</details>

<details>
<summary>4. Why can <code>ORDER BY yearly</code> use an alias, but <code>WHERE yearly &gt; 40000</code> cannot?</summary>

`SELECT` creates the alias after `WHERE` has run and before `ORDER BY` runs. Order of work: FROM, WHERE, SELECT, ORDER BY, LIMIT.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Ingrid:** On Friday I review the January hires. I need each of them graded, in a table of its own, so I can keep it open all day. **Senior** from 3 500, **mid** from 2 500, **junior** below that, and **not decided** where the salary is unknown.

Run all the steps first, then:

1. Create a table `pay_review` from `employees` with the columns `full_name`, `salary` and `grade`.
2. Keep only the people hired on or after `2027-01-01`.
3. Compute `grade` with a `CASE` that has four outcomes.

<details>
<summary>Hints</summary>

1. `CREATE TABLE pay_review AS SELECT … FROM employees …` copies the result of a query into a new table (you used this on Day 11).
2. The filter from step 2: `WHERE hired_on >= DATE '2027-01-01'`.
3. Start from the `CASE` of step 7 and add one more `WHEN salary >= 2500 THEN 'mid'` branch **between** the `senior` branch and the `ELSE`. The order of the branches matters.
</details>

*One thing to think about afterwards:* `pay_review` is a **copy**. If Mina's salary changes tomorrow, her row stays old. Day 27 shows a way to save a question instead of its answer.

<div data-widget="checks">

*On the website, **Check my work** shows which of these tasks are done.*

</div>

---

<details>
<summary>💻 Run it on your computer (optional)</summary>

The website runs a real PostgreSQL inside your browser, so you need nothing installed.
If you want your own server and have never used Docker, start with [Appendix A](../../appendix/a-docker/README.md). Then run the files in order — Bash / Git Bash:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day15-filtering-sorting-case-null/01_add_salary.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day15-filtering-sorting-case-null/01_add_salary.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `07_…`. (Run Days 1 to 14 first.)
</details>

---

**Vocabulary:** `WHERE` · `ORDER BY` · `NULLS LAST` · `LIMIT` / `OFFSET` · `BETWEEN` · `IN` · `LIKE` / `ILIKE` · `IS DISTINCT FROM` · three-valued logic · `COALESCE` · `CASE WHEN`

**Next:** Day 16 — INNER JOIN: who works on which game?
