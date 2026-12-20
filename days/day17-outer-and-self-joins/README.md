# Day 17 — Outer joins and self join: who is my manager?

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to keep the rows that have **no partner** (`LEFT`, `RIGHT` and `FULL JOIN`), why `ON` and `WHERE` are different in an outer join, and how a table can be joined **with itself**.

**Code today:** five steps and three errors on purpose.

---

## 🔁 Remember Days 2, 5 and 16

- Day 2: **NULL** means "unknown" or "nothing here", and you test it with `IS NULL`.
- Day 5: a **foreign key** points at a row in a table.
- Day 16: an inner join keeps only complete matches. Eight people with no game disappeared.

---

## 📖 The story

The studio is now too big for three founders to talk to everybody.

> **Ingrid:** Holiday requests, budgets, sign-offs: someone has to approve them. Every person needs one manager.
>
> **Emre:** Let's do it properly. I will lead the studio, and everyone else gets a manager.
>
> **Marek:** So we make a new table `managers` and type the names in again!
>
> **Hana:** But a manager is one of us. Priya is in `employees` already. Why type Priya twice?
>
> **Emre:** We will not. A column in `employees` can point at another row of **the same table**.
>
> **Priya:** Fine. Then show me the list of *everyone*, managers included. Last time your join lost eight people.

---

## 🧠 Which rows survive?

![Which rows INNER, LEFT, RIGHT and FULL joins keep](join-kinds.svg)

An **outer join** starts like an inner join. Then it adds back the rows that found no partner, and fills the missing columns with **NULL**.

---

## 🛠️ The steps

### Step 1 — a column that points back

```sql
-- file: 01_add_managers.sql
-- Day 17 / step 1: the studio grows managers. A manager is also an employee, so the column points back at employees.
ALTER TABLE employees
    ADD COLUMN manager_id INTEGER REFERENCES employees (employee_id)
    CONSTRAINT not_own_manager CHECK (manager_id <> employee_id);

-- Emre leads the studio, so his manager_id stays NULL
UPDATE employees SET manager_id = 1
WHERE full_name IN ('Marek Nowak', 'Hana Kim', 'Ingrid Johansson', 'Amara Okafor');

UPDATE employees SET manager_id = 1
WHERE full_name IN ('Kenji Watanabe', 'Mateus Silva', 'Mina Park', 'Priya Raman');

UPDATE employees SET manager_id = 2 WHERE full_name = 'Lucas Moreau';
UPDATE employees SET manager_id = 3 WHERE full_name IN ('Sofia Herrera', 'Deniz Yilmaz');
UPDATE employees SET manager_id = 7 WHERE full_name IN ('Tomas Novak', 'Chloe Martin', 'Yuki Tanaka');

SELECT employee_id, full_name, manager_id FROM employees ORDER BY employee_id;
```

- `manager_id` references `employees.employee_id`: a foreign key can point at its **own** table.
- Emre leads the studio, so Emre's `manager_id` stays **NULL**: there is nobody above.
- The `CHECK` refuses a person who manages themselves. It cannot catch a longer circle (A manages B, B manages A); that needs a trigger, which comes on Day 28.

### Step 2 — `LEFT JOIN`

```sql
-- file: 02_left_join.sql
-- Day 17 / step 2: LEFT JOIN keeps every row of the left table, with or without a partner

-- everybody, with their game if they have one (NULL where there is none)
SELECT e.full_name, g.title, a.hours_per_week
FROM employees AS e
LEFT JOIN assignments AS a ON a.employee_id = e.employee_id
LEFT JOIN games       AS g ON g.game_id     = a.game_id
ORDER BY e.full_name, g.title;

-- "who works on no game?": keep the rows where the partner is missing
SELECT e.full_name
FROM employees AS e
LEFT JOIN assignments AS a ON a.employee_id = e.employee_id
WHERE a.employee_id IS NULL
ORDER BY e.full_name;
```

- **Left** is the table before `JOIN`. Every one of its rows stays, so all 15 people appear: 17 rows, because Hana and Marek work on two games.
- `WHERE a.employee_id IS NULL` keeps only the rows where nothing matched: the **8** people with no game. This pattern is called an **anti-join**.
- Test for NULL on a column that can never be NULL in a real match, such as the key.

### Step 3 — `ON` or `WHERE`?

```sql
-- file: 03_on_or_where.sql
-- Day 17 / step 3: in an outer join, ON and WHERE are not the same

-- condition in ON: every person stays; only Paper Kites rows can attach (15 people)
SELECT e.full_name, a.hours_per_week AS kites_hours
FROM employees AS e
LEFT JOIN assignments AS a ON a.employee_id = e.employee_id AND a.game_id = 2
ORDER BY e.full_name;

-- same condition in WHERE: it runs after the join and throws the NULL rows away (4 people)
SELECT e.full_name, a.hours_per_week AS kites_hours
FROM employees AS e
LEFT JOIN assignments AS a ON a.employee_id = e.employee_id
WHERE a.game_id = 2
ORDER BY e.full_name;
```

- `ON` decides **which rows may attach**. A person with no matching row stays, with NULL.
- `WHERE` runs **after** the join. `a.game_id = 2` is not true for NULL, so those rows are thrown away: the outer join quietly became an inner join.
- 15 rows against 4, from moving one condition.

### Step 4 — `RIGHT` and `FULL`

```sql
-- file: 04_right_and_full.sql
-- Day 17 / step 4: RIGHT JOIN and FULL JOIN

-- RIGHT JOIN keeps every row of the right table (it is a LEFT JOIN read backwards)
SELECT d.department_name, e.full_name
FROM employees AS e
RIGHT JOIN departments AS d ON d.department_id = e.department_id
WHERE e.employee_id IS NULL;

-- FULL JOIN keeps both sides: spaces nobody uses AND people without a space
SELECT p.space_code, e.full_name
FROM parking_spaces AS p
FULL JOIN employees AS e ON e.employee_id = p.employee_id
ORDER BY p.space_code, e.full_name;
```

- `RIGHT JOIN` keeps every row of the table after `JOIN`. It finds Marketing, a department with no people. Most people swap the two tables and write `LEFT JOIN` instead, because it reads more easily.
- `FULL JOIN` keeps both sides: the free parking space `P3` **and** the thirteen people without a space.

### Step 5 — the self join

```sql
-- file: 05_self_join.sql
-- Day 17 / step 5: a self join reads one table twice, under two names (e = employee, m = manager)

-- "who is my manager?" The inner join drops the person without a manager
SELECT e.full_name AS employee, m.full_name AS manager
FROM employees AS e
JOIN employees AS m ON m.employee_id = e.manager_id
ORDER BY m.full_name, e.full_name;

-- the left join keeps Emre too
SELECT e.full_name AS employee, COALESCE(m.full_name, '(nobody)') AS manager
FROM employees AS e
LEFT JOIN employees AS m ON m.employee_id = e.manager_id
ORDER BY e.employee_id;

-- who leads nobody? join the other way round and keep the unmatched rows
SELECT m.full_name AS leads_nobody
FROM employees AS m
LEFT JOIN employees AS e ON e.manager_id = m.employee_id
WHERE e.employee_id IS NULL
ORDER BY m.full_name;
```

- The same table appears twice. The **aliases** make two roles: `e` is the employee, `m` is the manager.
- The inner join returns 14 rows: Emre has no manager, so Emre is missing. The left join returns all 15, and `COALESCE` replaces the NULL with a word.
- Turning the join around answers "who leads nobody?".

---

## 🚫 Three statements that fail *(on purpose)*

A manager who does not exist:

```sql
UPDATE employees SET manager_id = 999 WHERE full_name = 'Lucas Moreau';
```

- The foreign key works inside one table too.

A person who is their own manager:

```sql
UPDATE employees SET manager_id = employee_id WHERE full_name = 'Marek Nowak';
```

- The `CHECK` constraint from step 1 refuses it.

A self join without aliases:

```sql
SELECT *
FROM employees
JOIN employees ON employees.manager_id = employees.employee_id;
```

- PostgreSQL cannot tell the two copies apart: *table name "employees" specified more than once*. Each copy needs its own name.

---

## 🔍 Something is missing — on purpose

Hana looks at the list and asks: "**How many** people does Emre lead? How big is each department, and what does it cost per month?" We can list rows, but we cannot yet **count or add them up**. That is **Day 18**: `GROUP BY`, `HAVING` and the aggregate functions.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. <code>employees LEFT JOIN assignments</code> returns 17 rows although there are 15 people. Why?</summary>

Every person appears at least once. Hana and Marek match two assignments each, so they appear twice: 15 + 2 = 17.
</details>

<details>
<summary>2. You write <code>LEFT JOIN</code> and then <code>WHERE a.game_id = 2</code>. What happens to people with no game?</summary>

They disappear. Their <code>game_id</code> is NULL, and NULL = 2 is not true. Put the condition in <code>ON</code> to keep them.
</details>

<details>
<summary>3. Why does a self join need two aliases?</summary>

The one table plays two roles. Without two names, the database cannot tell which copy a column belongs to.
</details>

<details>
<summary>4. Why is Emre missing from the inner self join?</summary>

Emre's <code>manager_id</code> is NULL, and NULL never equals an <code>employee_id</code>. A left join keeps the row.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Ingrid:** I need one sheet for approvals: every person, who signs for them, and their department. Everyone, including the person at the top.

Run all the steps first, then:

1. Create a table `org_chart` with the columns `person`, `manager` and `department`.
2. It must hold **every** employee.
3. Where there is no manager, write `(nobody)`.

<details>
<summary>Hints</summary>

1. Join `employees` to itself, and to `departments`.
2. Think about which of the two joins must be a `LEFT JOIN`.
3. `COALESCE(m.full_name, '(nobody)') AS manager`.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day17-outer-and-self-joins/01_add_managers.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day17-outer-and-self-joins/01_add_managers.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `05_…`. (Run Days 1 to 16 first.)
</details>

---

**Vocabulary:** outer join · `LEFT JOIN` · `RIGHT JOIN` · `FULL JOIN` · anti-join · self join · `ON` versus `WHERE`

**Next:** Day 18 — counting and adding up: `GROUP BY` and `HAVING`.
