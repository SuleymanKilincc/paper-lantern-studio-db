# Day 6 — Repeated data and anomalies

> 🇹🇷 [Bu dersin Türkçesi](README.tr.md)

**Today you will learn:** why writing the same fact in many rows goes wrong — the three **anomalies** — and how giving that fact its own table fixes it.

**Code today:** eight short steps and two errors on purpose.

---

## 🔁 Remember Day 5

- A **foreign key** stores a number that points at a row in another table.
- Rename a department **once**, and every employee in it shows the new name.
- `job_title` is still plain text, typed again for every person. Today that costs something.

---

## 📖 The story

Ingrid is preparing the first payroll.

> **Ingrid:** The database says we have **one** programmer. I pay two.
>
> **Marek:** Impossible. I added Kenji myself. Late at night, but I added him.
>
> **Emre:** There he is. "Programer", with one m. To the database that is a different job.
>
> **Ingrid:** So any total grouped by job is wrong, and nothing warned us?
>
> **Emre:** Nothing could. We never told the database which job titles exist.

---

## 🧱 Repeated data

When the same fact is stored in many places, we call it **redundancy**. It brings three kinds of trouble, called **anomalies**:

| Anomaly | What goes wrong | In our table |
|---------|-----------------|--------------|
| **Update** | One fact must be changed in many rows; miss one and they disagree | Renaming "Artist" |
| **Deletion** | Removing one thing also erases another fact | The last sound designer leaves, and "Sound Designer" is gone |
| **Insertion** | A fact cannot be stored until something else exists | A new job nobody holds yet |

Think of a friend's phone number written in five different notebooks. When the number changes, you will find four of them. One contacts list, and everything else just says "call Ada", has no such problem.

The cure is the same move as yesterday: **give the fact its own table, write it once, and point at it.**

---

## 🛠️ Build it

First we feel each problem (inside `BEGIN … ROLLBACK`, so nothing is damaged), then we fix the design.

### Step 1 — Ingrid's question

```sql
-- file: 01_count_titles.sql
-- Day 6 / step 1: how many people hold each job?
SELECT job_title, count(*) AS people
FROM employees
GROUP BY job_title
ORDER BY job_title;
```

- `GROUP BY job_title` puts rows with the same title in one pile, and `count(*)` counts each pile. (More on this on **Day 18**.)
- `Programer` and `Programmer` are two piles. The database compares letters, not meanings.

### Step 2 — the update anomaly

```sql
-- file: 02_update_anomaly.sql
-- Day 6 / step 2: rename a job, but miss a row (then we undo it)
BEGIN;
UPDATE employees SET job_title = '2D Artist' WHERE full_name = 'Hana Kim';

SELECT full_name, job_title
FROM employees
WHERE department_id = 7
ORDER BY employee_id;

ROLLBACK;
```

- The studio wanted to rename "Artist". Only Hana's row was changed, so two people with the same job now have different titles.

### Step 3 — the deletion anomaly

```sql
-- file: 03_delete_anomaly.sql
-- Day 6 / step 3: remove one person, lose a whole fact (then we undo it)
BEGIN;
DELETE FROM employees WHERE full_name = 'Lucas Moreau';

SELECT DISTINCT job_title FROM employees ORDER BY job_title;

ROLLBACK;
```

- `DISTINCT` shows each title once.
- We only wanted to remove a person, and the studio forgot that the job "Sound Designer" exists at all.

The **insertion anomaly** is the mirror image: the studio plans to hire a Producer, but there is nowhere to write "Producer" until a person has that job.

### Step 4 — a table of jobs

```sql
-- file: 04_create_jobs.sql
-- Day 6 / step 4: every job title gets exactly one row
CREATE TABLE jobs (
    job_id     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    job_title  VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO jobs (job_title) VALUES
    ('Programmer'),
    ('Game Designer'),
    ('Artist'),
    ('Sound Designer'),
    ('QA Lead'),
    ('Accountant'),
    ('Producer');

SELECT * FROM jobs ORDER BY job_id;
```

- Each title now has **one row** and its own primary key. A table like this is often called a **lookup table**.
- `NOT NULL UNIQUE` means: a title is required, and no title appears twice. Tomorrow is all about rules like these.
- `Producer` is there although nobody holds it yet: the insertion anomaly is gone.

### Step 5 — point at the jobs

```sql
-- file: 05_link_employees.sql
-- Day 6 / step 5: point every employee at a job
ALTER TABLE employees ADD COLUMN job_id INTEGER REFERENCES jobs (job_id);

UPDATE employees AS e
SET job_id = j.job_id
FROM jobs AS j
WHERE j.job_title = e.job_title;

SELECT full_name, job_title, job_id FROM employees ORDER BY employee_id;
```

- `ALTER TABLE … ADD COLUMN` adds a foreign key to a table that already has rows.
- `UPDATE … FROM jobs` fills it in: each employee is matched to the job with the same title.
- Seven rows matched. **Kenji did not**: no job is spelled "Programer", so his `job_id` is NULL. The typo has nowhere to hide.

### Step 6 — fix the one that did not match

```sql
-- file: 06_fix_the_typo.sql
-- Day 6 / step 6: the row that matched nothing
UPDATE employees
SET job_id = (SELECT job_id FROM jobs WHERE job_title = 'Programmer')
WHERE full_name = 'Kenji Watanabe';

SELECT full_name FROM employees WHERE job_id IS NULL;
```

- The query in brackets looks up the id of "Programmer", so we never type the number by hand.
- The last query returns **no rows**: everyone now has a job.

### Step 7 — remove the copies

```sql
-- file: 07_drop_old_column.sql
-- Day 6 / step 7: remove the copies
ALTER TABLE employees ALTER COLUMN job_id SET NOT NULL;
ALTER TABLE employees DROP COLUMN job_title;

SELECT * FROM employees ORDER BY employee_id;
```

- `SET NOT NULL`: from now on, nobody can be hired without a job.
- `DROP COLUMN` deletes the old text column **and its data**. We did it only after checking that every row had its number.

### Step 8 — ask again

```sql
-- file: 08_count_again.sql
-- Day 6 / step 8: ask the first question again
SELECT j.job_title, count(e.employee_id) AS people
FROM jobs AS j
LEFT JOIN employees AS e ON e.job_id = j.job_id
GROUP BY j.job_id, j.job_title
ORDER BY j.job_id;
```

- Two programmers. Ingrid can run the payroll.
- `LEFT JOIN` keeps jobs that nobody holds, so `Producer` shows `0`. (**Day 17**.)

### Typos now have nowhere to go *(both fail on purpose)*

Point an employee at a job that does not exist:

```sql
UPDATE employees SET job_id = 99 WHERE full_name = 'Kenji Watanabe';
```

Add a job that is already there:

```sql
INSERT INTO jobs (job_title) VALUES ('Programmer');
```

- An honest limit: nothing stops someone adding a *new* job spelled "Programer". But adding a job is now a deliberate act on a short list that everyone can read, not a side effect of typing someone's name.

---

## 🔍 Something is missing — on purpose

You can still add an employee with no name, or a department with a floor of `-4`. The database does not yet know that those are nonsense. **Day 7** teaches it.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. A job is renamed, but one row holding the old title is missed. What is this?</summary>

The **update anomaly**: the same fact lives in many rows, and the copies now disagree.
</details>

<details>
<summary>2. Job titles exist only inside <code>employees</code>. How do you record a job nobody holds yet?</summary>

You cannot, without inventing a fake employee. That is the **insertion anomaly**.
</details>

<details>
<summary>3. Why can the "Programer" typo no longer happen to an employee?</summary>

Employees store a number that must exist in `jobs`. The title itself is written only once.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

1. "Artist" is now called **2D Artist**. Change it for everyone with a single `UPDATE`.
2. The studio plans to hire a **Composer**. Record the job today, although nobody holds it.
3. Try to add a second `Producer` job. Which rule stops you?
4. Suppose someone adds a `department_name` column to `employees` "to save a join". Which anomalies come back?

<details>
<summary>Hints</summary>

1. `UPDATE jobs SET job_title = '2D Artist' WHERE job_title = 'Artist';`
2. `INSERT INTO jobs (job_title) VALUES ('Composer');`
3. `UNIQUE`.
4. All three, starting with the update anomaly: renaming a department would mean changing every employee row again.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day06-anomalies/01_count_titles.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day06-anomalies/01_count_titles.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `08_…`. (Run Days 1 to 5 first.)
</details>

---

**Vocabulary:** redundancy · update anomaly · insertion anomaly · deletion anomaly · lookup table · `DROP COLUMN`

**Next:** Day 7 — constraints, and the first hiring wave. Priya has been waiting to break things.
