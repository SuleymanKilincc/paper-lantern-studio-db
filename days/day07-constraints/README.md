# Day 7 — Constraints 🔥

> 🇹🇷 [Bu dersin Türkçesi](README.tr.md)

**Today you will learn:** how to write rules the database enforces by itself — **NOT NULL**, **UNIQUE**, **CHECK**, **DEFAULT** — and what happens to a whole `INSERT` when one row breaks a rule.

**Code today:** six steps, four errors on purpose, and the first **studio crisis**.

---

## 🔁 Remember Day 6

- The same fact written many times goes wrong; give it one row and point at it.
- You have already met three rules: **primary key**, **foreign key**, and the `NOT NULL UNIQUE` on job titles.

---

## 📖 The story

Hiring wave 1 arrives next week. Priya, the QA lead, gets one afternoon with the database.

> **Priya:** I added a department with no name, on floor **minus four**, with a negative budget. It said "INSERT 0 1". Very polite.
>
> **Marek:** Who would do that?
>
> **Priya:** You, at midnight. I also made a second "Art".
>
> **Hana:** So which Art am I in now?
>
> **Emre:** The app could check all this. But the app is not the only door: there are scripts, imports, and Marek. We put the rules **in the database**, where every door leads.

---

## 🧱 Constraints

A **constraint** is a rule attached to a table. Every `INSERT` and `UPDATE`, from anywhere, must pass it, or nothing is saved.

| Constraint | The rule | Where we use it |
|------------|----------|-----------------|
| `NOT NULL` | A value is required | names, hire date |
| `UNIQUE` | No two rows may share it | department name, work email |
| `CHECK` | A condition must not be false | floor, budget |
| `PRIMARY KEY` | `NOT NULL` + `UNIQUE`, one per table | every id (Day 4) |
| `REFERENCES` | The value must exist over there | department, job (Days 5–6) |

`DEFAULT` is a helper rather than a restriction: the value to use when you give none.

Think of the bouncer at a door. It does not matter which street you came from; everyone shows the same ticket at the same door.

---

## 🛠️ Build it

In the **Database panel**, each rule appears under its table as you add it. A `!` after a type means `NOT NULL`.

### Step 1 — what is accepted today?

```sql
-- file: 01_anything_goes.sql
-- Day 7 / step 1: what does the database accept today? (then we undo it)
BEGIN;
INSERT INTO departments (department_name, floor, budget) VALUES
    (NULL,  -4, -500.00),
    ('Art',  2,    0.00);

SELECT * FROM departments ORDER BY department_id;

ROLLBACK;
```

- A nameless department on floor -4 and a second "Art" both go in. The database only enforces rules it has been told.
- `ROLLBACK` removes them again. The ids 10 and 11 are used up, though (Day 4: identity never goes back).

### Step 2 — required values

```sql
-- file: 02_not_null.sql
-- Day 7 / step 2: some values are required
ALTER TABLE departments ALTER COLUMN department_name SET NOT NULL;
ALTER TABLE employees ALTER COLUMN full_name SET NOT NULL;
ALTER TABLE employees ALTER COLUMN hired_on SET NOT NULL;
ALTER TABLE employees ALTER COLUMN department_id SET NOT NULL;
```

- `SET NOT NULL` works only if no existing row breaks it. If one did, PostgreSQL would refuse, and you would fix the data first.

### Step 3 — values that may not repeat

```sql
-- file: 03_unique.sql
-- Day 7 / step 3: some values may not repeat
ALTER TABLE departments ADD CONSTRAINT department_name_unique UNIQUE (department_name);

ALTER TABLE employees ADD COLUMN work_email VARCHAR(100) UNIQUE;

UPDATE employees SET work_email = 'kenji@paperlantern.example' WHERE full_name = 'Kenji Watanabe';
UPDATE employees SET work_email = 'priya@paperlantern.example' WHERE full_name = 'Priya Raman';

SELECT full_name, work_email FROM employees ORDER BY employee_id;
```

- `ADD CONSTRAINT department_name_unique` gives the rule a name, so error messages say what was broken.
- Six people have no email yet, and that is allowed: `UNIQUE` does not treat two NULLs as equal (Day 2: NULL means "unknown").

### Step 4 — values that must make sense

```sql
-- file: 04_check.sql
-- Day 7 / step 4: some values must make sense
ALTER TABLE departments ADD CONSTRAINT floor_exists CHECK (floor BETWEEN 1 AND 3);
ALTER TABLE departments ADD CONSTRAINT budget_not_negative CHECK (budget >= 0);

SELECT department_name, floor, budget FROM departments ORDER BY department_id;
```

- `CHECK (…)` holds any condition about the row.
- Audio's budget is still NULL and it passed: `NULL >= 0` is *unknown*, and `CHECK` rejects only a clear *false*.

### Step 5 — a value when none is given

```sql
-- file: 05_default.sql
-- Day 7 / step 5: a value to use when none is given (then we remove the test row)
ALTER TABLE employees ALTER COLUMN hired_on SET DEFAULT CURRENT_DATE;

INSERT INTO employees (full_name, department_id, job_id)
VALUES ('Test Person', 2, 1)
RETURNING full_name, hired_on;

DELETE FROM employees WHERE full_name = 'Test Person';
```

- The `INSERT` did not mention `hired_on`, so it got today's date. `RETURNING` shows what was actually stored. Then we delete the test row; employee id 9 is used up (Day 4 again).

### Priya tries again *(all three fail on purpose)*

```sql
INSERT INTO departments (department_name, floor, budget) VALUES ('Art', 2, 0);
```

```sql
INSERT INTO departments (department_name, floor, budget) VALUES ('Basement', -4, 1000);
```

```sql
INSERT INTO employees (department_id, job_id) VALUES (2, 1);
```

- Read each message: it names the rule that was broken. A good constraint name is a free error message.

---

## 🔥 Crisis: hiring wave 1

Three people start on 1 December. The list was typed in a hurry:

> **Marek:** Done! All three in one command. Mateus goes to Programming, that is department 22.
>
> **Emre:** It is department **2**.

```sql
INSERT INTO employees (full_name, hired_on, department_id, job_id) VALUES
    ('Amara Okafor', '2026-12-01',  9, 7),
    ('Mateus Silva', '2026-12-01', 22, 1),
    ('Deniz Yilmaz', '2026-12-01',  7, 3);
```

- The foreign key catches department `22`. But look at the panel: Amara and Deniz were **not** added either, although their rows were fine.
- One statement happens **completely or not at all**. Half a hiring list would be worse than none: you would not know who is missing. (**Day 22** stretches this idea over many statements.)

### Step 6 — the corrected list

```sql
-- file: 06_hiring_wave.sql
-- Day 7 / step 6: hiring wave 1, with the list corrected
-- (9 = Production, 2 = Programming, 7 = Art; jobs: 7 = Producer, 1 = Programmer, 3 = Artist)
INSERT INTO employees (full_name, work_email, hired_on, department_id, job_id) VALUES
    ('Amara Okafor', 'amara@paperlantern.example',  '2026-12-01', 9, 7),
    ('Mateus Silva', 'mateus@paperlantern.example', '2026-12-01', 2, 1),
    ('Deniz Yilmaz', 'deniz@paperlantern.example',  '2026-12-01', 7, 3);

SELECT e.full_name, j.job_title, d.department_name, e.hired_on
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
JOIN jobs AS j ON j.job_id = e.job_id
ORDER BY e.employee_id;
```

- Eleven people, every one with a real department and a real job.

---

## 🗓️ Week 1 in one breath

A table (Day 1) with honest types (Day 2) that you can change safely (Day 3), where every row has an identity (Day 4), rows point at each other (Day 5), each fact is written once (Day 6), and nonsense is turned away at the door (Day 7). That is a small, **trustworthy** database.

---

## 🔍 Something is missing — on purpose

We grew these tables one `ALTER TABLE` at a time, fixing problems as they hit. Next week the studio gets game projects, and this time we **draw first**: Day 8, the ER model.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. <code>budget</code> has <code>CHECK (budget >= 0)</code>. What happens when you store a NULL budget?</summary>

It is accepted. `NULL >= 0` is unknown, not false. If the value is required, add `NOT NULL` too.
</details>

<details>
<summary>2. One <code>INSERT</code> adds three employees and the second names a department that does not exist. How many are added?</summary>

None. A statement succeeds completely or not at all.
</details>

<details>
<summary>3. When is a column's <code>DEFAULT</code> used?</summary>

When the `INSERT` leaves the column out. Writing `NULL` yourself means "store NULL".
</details>

</div>

---

## 🧩 Studio crisis challenge (optional, for coders)

Wave 1 is bigger than planned. Do it all without breaking a rule:

1. Open a **Support** department on floor 2 with a budget of `40000`.
2. Add the job **QA Tester**.
3. Hire **Yuki Tanaka** into Support as a QA Tester, with a work email. Leave out the hire date and see what you get.
4. Give the three founders their own work emails.
5. Try to give a second person an email that is already taken, and read the message.

<details>
<summary>Hints</summary>

1. `INSERT INTO departments (department_name, floor, budget) VALUES ('Support', 2, 40000);`
2. `INSERT INTO jobs (job_title) VALUES ('QA Tester');`
3. Look up the two ids first, or let the database do it:

   ```
   INSERT INTO employees (full_name, work_email, department_id, job_id)
   VALUES ('Yuki Tanaka', 'yuki@paperlantern.example',
           (SELECT department_id FROM departments WHERE department_name = 'Support'),
           (SELECT job_id FROM jobs WHERE job_title = 'QA Tester'));
   ```

4. One `UPDATE` per person, for example `UPDATE employees SET work_email = 'emre@paperlantern.example' WHERE full_name = 'Emre Aksoy';`
5. `UNIQUE` stops you.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day07-constraints/01_anything_goes.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day07-constraints/01_anything_goes.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `06_…`. (Run Days 1 to 6 first.)
</details>

---

**Vocabulary:** constraint · `NOT NULL` · `UNIQUE` · `CHECK` · `DEFAULT` · all or nothing

**Next:** Day 8 — the ER model: drawing the studio on paper before building it.
