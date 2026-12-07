# Day 5 — Relationships: foreign key, 1:N

> 🇹🇷 [Bu dersin Türkçesi](README.tr.md)

**Today you will learn:** how a row in one table points at a row in another — the **foreign key** — what **one-to-many** means, and how the database keeps those pointers honest.

**Code today:** six short steps and two errors on purpose.

---

## 🔁 Remember Day 4

- Every department has a **primary key**, `department_id`: unique, never NULL.
- So "department 2" can only ever mean one row. Today that number starts to be useful.

---

## 📖 The story

The studio finally has **people**: the three founders and the first hires.

> **Hana:** Where do we write who works in which department?
>
> **Marek:** Easy. Add a column to `departments`: "people".
>
> **Hana:** Art has two of us. Programming has two. Next month, ten. How many columns will that be?
>
> **Emre:** Turn it around. People get their own table, and each person carries **one number**: the id of their department.

---

## 🧱 Relationships

![Three employee rows each point by number at one department row](relationship.svg)

- A **foreign key** is a column whose values must already exist as a primary key somewhere else. `employees.department_id` is one: it points at `departments.department_id`.
- This is a **one-to-many (1:N)** relationship: **one** department has **many** employees, and each employee has **one** department.
- The foreign key always goes on the **"many" side**: each person writes down one department. A department could never write down all of its people in a single cell.

Think of a student's timetable: next to each lesson is a **room number**. The number is enough to find the room, and if the room is repainted, no timetable needs to change.

Why not copy the department's *name* and *floor* into every employee row instead? Because then one change would have to be made in many places — and copies drift apart. That is tomorrow's lesson.

---

## 🛠️ Build it

Run each step in order (on the website: **Run**, or **Run all steps**). In the **Database panel**, the new foreign key appears as `department_id → departments`, and a small diagram shows the arrow.

### Step 1 — the numbers we can point at

```sql
-- file: 01_department_ids.sql
-- Day 5 / step 1: the numbers an employee can point at
SELECT department_id, department_name
FROM departments
ORDER BY department_id;
```

- These are the ids the database handed out on Day 4. (8 is missing: that was the duplicate Art row.)

### Step 2 — a table of people

```sql
-- file: 02_create_employees.sql
-- Day 5 / step 2: a table of people; department_id must exist in departments
CREATE TABLE employees (
    employee_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name      VARCHAR(100),
    job_title      VARCHAR(50),
    hired_on       DATE,
    department_id  INTEGER REFERENCES departments (department_id)
);
```

- `REFERENCES departments (department_id)` makes `department_id` a **foreign key**: only a number that exists in `departments` is allowed.
- Every table gets its own primary key too: `employee_id`.

### Step 3 — the first employees

```sql
-- file: 03_first_employees.sql
-- Day 5 / step 3: the founders and the first hires
-- (2 = Programming, 3 = Game Design, 7 = Art, 1 = Audio, 6 = QA, 5 = Finance)
INSERT INTO employees (full_name, job_title, hired_on, department_id) VALUES
    ('Emre Aksoy',       'Programmer',     '2026-01-15', 2),
    ('Marek Nowak',      'Game Designer',  '2026-01-15', 3),
    ('Hana Kim',         'Artist',         '2026-01-15', 7),
    ('Kenji Watanabe',   'Programer',      '2026-10-01', 2),
    ('Sofia Herrera',    'Artist',         '2026-10-12', 7),
    ('Lucas Moreau',     'Sound Designer', '2026-11-02', 1),
    ('Priya Raman',      'QA Lead',        '2026-11-09', 6),
    ('Ingrid Johansson', 'Accountant',     '2026-11-16', 5);

SELECT * FROM employees ORDER BY employee_id;
```

- Each row carries just a number for its department: no names, no floors.

### Step 4 — follow the numbers

```sql
-- file: 04_who_works_where.sql
-- Day 5 / step 4: follow each person's number to their department
SELECT e.full_name, d.department_name, d.floor
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
ORDER BY e.employee_id;
```

- `JOIN … ON d.department_id = e.department_id` follows each person's number to the matching department row and puts the two side by side. **Day 16** is all about joins; today, just notice that the name and the floor come from `departments`, never typed again.

### Step 5 — one department, many people

```sql
-- file: 05_one_to_many.sql
-- Day 5 / step 5: one department, many people
SELECT full_name, job_title
FROM employees
WHERE department_id = 2
ORDER BY employee_id;
```

- Department `2` appears in two employee rows: that is the **N** in 1:N.

### Step 6 — rename once, everyone sees it

```sql
-- file: 06_rename_once.sql
-- Day 5 / step 6: rename a department once: everyone sees it (then we undo it)
BEGIN;
UPDATE departments SET department_name = 'Design' WHERE department_id = 3;

SELECT e.full_name, d.department_name
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE d.department_id = 3;

ROLLBACK;
```

- We renamed **one** row in `departments`, and Marek's department changed in the join without touching `employees` at all.
- `BEGIN … ROLLBACK` (Day 3) throws the change away again, so the studio keeps its names.

### The arrow is guarded *(both fail on purpose)*

Hire someone into a department that does not exist:

```sql
INSERT INTO employees (full_name, job_title, hired_on, department_id)
VALUES ('Ghost', 'Tester', '2026-11-20', 99);
```

Close a department that still has people:

```sql
DELETE FROM departments WHERE department_id = 2;
```

- PostgreSQL refuses both: *violates foreign key constraint*. There can never be an employee pointing at nothing. This guarantee is called **referential integrity**.

---

## 🔍 Something is missing — on purpose

Look closely at Kenji's job title in Step 3. Notice anything? Hold that thought: **Day 6** is about what happens when the same fact is typed again and again.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. What does <code>REFERENCES departments (department_id)</code> guarantee?</summary>

Every `department_id` in `employees` (that is not NULL) exists in `departments`.
</details>

<details>
<summary>2. One department has many employees. In which table does the foreign key go?</summary>

In `employees`, the "many" side: each person records one department.
</details>

<details>
<summary>3. What happens if you delete a department that still has employees?</summary>

PostgreSQL refuses with a foreign key error. (Other behaviours, such as `ON DELETE CASCADE`, exist; refusing is the default.)
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

1. Hire **Amara Okafor** as a `Producer`, from `2026-12-01`, into **Production**. Find the department's id first.
2. **Sofia Herrera** moves to **Game Design**. Change one number.
3. Try to hire someone into department `100` and read the message. What protected you?
4. Marketing has no employees. Predict whether you can delete it, try it, then press **Reset**.

<details>
<summary>Hints</summary>

1. `SELECT department_id FROM departments WHERE department_name = 'Production';` then `INSERT INTO employees (full_name, job_title, hired_on, department_id) VALUES ('Amara Okafor', 'Producer', '2026-12-01', <that id>);`
2. `UPDATE employees SET department_id = 3 WHERE full_name = 'Sofia Herrera';`
3. The foreign key.
4. Yes: nobody points at it, so deleting it leaves no broken arrow.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day05-relationships/01_department_ids.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day05-relationships/01_department_ids.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `06_…`. (Run Days 1 to 4 first.)
</details>

---

**Vocabulary:** relationship · foreign key · `REFERENCES` · one-to-many (1:N) · referential integrity · `JOIN` (first look)

**Next:** Day 6 — repeated data and anomalies: the day the studio could not count its own programmers.
