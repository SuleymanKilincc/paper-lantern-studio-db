# Day 27 — Views, roles and GRANT: a staff list without salaries

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how a **view** shows a part of the data, how **roles** and **`GRANT`** decide who may do what, and why user input must reach the database as a **parameter**.

**Code today:** six steps and two errors on purpose.

---

## 🔁 Remember Days 15, 16 and 26

- Day 15: `WHERE` chooses rows; the column list chooses columns.
- Day 16: a join brings the department and job names next to each person.
- Day 26: the dashboard is fast now, so everybody wants to open it.

---

## 📖 The story

> **Marek:** I gave the new marketing people the database password. They only need the staff list!
>
> **Ingrid:** The staff list with my salary in it. And everybody else's.
>
> **Priya:** And the intranet search box. I typed something odd in it and got the whole company.
>
> **Burak:** Two problems, one habit: give each person, and each program, only what it needs.

---

## 🧠 A window, and a key for it

![The employees table, a view without salary, and two roles](roles.svg)

A **view** is a saved `SELECT` with a name. It stores no rows: it looks at the tables every time, like a window cut in a wall that shows only part of the room.

A **role** is a user or a group of users. A new role may do almost nothing. **`GRANT`** gives a privilege (`SELECT`, `INSERT`, `UPDATE`, `DELETE` …) on a table, view or even single columns; **`REVOKE`** takes it back.

---

## 🛠️ The steps

### Step 1 — the view

```sql
-- file: 01_view.sql
-- Day 27 / step 1: a view is a saved question: a staff list with no salary in it
CREATE VIEW staff_directory AS
SELECT e.employee_id, e.full_name, e.work_email, d.department_name, j.job_title
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
JOIN jobs AS j ON j.job_id = e.job_id;

SELECT * FROM staff_directory ORDER BY employee_id LIMIT 6;
```

- The view has no salary and no manager. Whoever reads it cannot ask for what is not there.

### Step 2 — a role for readers

```sql
-- file: 02_role.sql
-- Day 27 / step 2: a role that may read the list, and nothing else
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'staff_reader') THEN
        CREATE ROLE staff_reader NOLOGIN;
    END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO staff_reader;
GRANT SELECT ON staff_directory TO staff_reader;

-- become that role for a moment, then come back
SET ROLE staff_reader;
SELECT current_user AS who, count(*) AS people FROM staff_directory;
RESET ROLE;
```

- `NOLOGIN` makes a role that nobody signs in as: it is a bundle of rights that real users receive.
- `SET ROLE` lets you try the database as that role, and `RESET ROLE` returns. The block with `DO` only creates the role if it is missing.

### Step 3 — finance sees more

```sql
-- file: 03_finance.sql
-- Day 27 / step 3: a role on top of a role, with a grant on three columns only
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'finance_reader') THEN
        CREATE ROLE finance_reader NOLOGIN;
    END IF;
END
$$;

GRANT staff_reader TO finance_reader;
GRANT SELECT (employee_id, full_name, salary) ON employees TO finance_reader;

SET ROLE finance_reader;
SELECT full_name, salary FROM employees WHERE employee_id BETWEEN 4 AND 8 ORDER BY employee_id;
RESET ROLE;
```

- `GRANT staff_reader TO finance_reader` makes finance a **member**: it gets the readers' rights too.
- The second grant names **columns**. Finance can read names and salaries, not the rest of the table.

### Step 4 — ask who can do what

```sql
-- file: 04_who_can_do_what.sql
-- Day 27 / step 4: ask the database who can read what
SELECT r.role_name,
       has_table_privilege(r.role_name, 'staff_directory', 'SELECT')   AS directory,
       has_column_privilege(r.role_name, 'employees', 'salary', 'SELECT') AS salary,
       has_table_privilege(r.role_name, 'staff_directory', 'UPDATE')   AS can_change_list
FROM (VALUES ('staff_reader'), ('finance_reader')) AS r(role_name)
ORDER BY r.role_name;
```

- Privileges are data as well: you can check them instead of remembering them.

### Step 5 — how the search box was broken

```sql
-- file: 05_injection.sql
-- Day 27 / step 5: a program that glues user input into SQL text
SELECT 'SELECT full_name FROM staff_directory WHERE full_name = ''' || typed || '''' AS the_program_sends
FROM (VALUES (1, 'Hana Kim'), (2, $$x' OR '1'='1$$)) AS box(n, typed)
ORDER BY n;

-- this is what the second text means to the database
SELECT count(*) AS names_returned
FROM staff_directory
WHERE full_name = 'x' OR '1' = '1';
```

- The program builds text: its SQL, then whatever the visitor typed, then a closing quote.
- The second "name" closes the quote early and adds `OR '1'='1'`, which is true for every row. The visitor has written part of your query. This is **SQL injection**.

### Step 6 — the parameter

```sql
-- file: 06_parameters.sql
-- Day 27 / step 6: a parameter is sent apart from the SQL, so it stays a value
PREPARE find_staff(text) AS
SELECT full_name, department_name FROM staff_directory WHERE full_name = $1;

EXECUTE find_staff('Hana Kim');

EXECUTE find_staff($$x' OR '1'='1$$);

DEALLOCATE find_staff;
```

- `$1` is a **parameter**: the database reads the statement first and receives the value afterwards. The strange text is now just a strange name that nobody has, so it returns no rows.
- In a program you do not write `PREPARE` yourself: every database library has a way to pass values separately. **Always use it.** Removing quotes by hand is not the same thing.

### ☁️ Cloud box: who can even reach the server?

Privileges decide what a connected user may do. Before that, three questions decide who gets to connect at all:

- **Network:** a database should not answer the whole internet. Allow only your application's servers (firewall rules, private networks).
- **Encryption:** use **SSL/TLS** for the connection, so passwords and rows cannot be read on the way.
- **Secrets:** a password does not belong in the code or in the repository. Keep it in the environment or a secret store, and give each program its own role.

Managed databases in the cloud offer all three as settings; they are not safe just because they are in the cloud.

---

## 🚫 Two statements that fail *(on purpose)*

A reader asks for salaries:

```sql
SET ROLE staff_reader;
SELECT full_name, salary FROM employees;
```

- *permission denied for table employees*. The view was allowed, the table was not.

A reader tries to make a copy:

```sql
SET ROLE staff_reader;
CREATE TABLE my_copy AS SELECT * FROM staff_directory;
```

- *permission denied for schema public*. Reading is one right; creating is another.

Both blocks were undone as a whole, including `SET ROLE`, so you are yourself again. Note what a grant cannot do: somebody who may read can still copy what they read onto paper.

---

## 🔍 Something is missing — on purpose

Ingrid opens a salary and it is not the number she remembers. Who changed it, and when? Privileges said who **may**; nothing says who **did**. That is **Day 28**: functions and triggers.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. What does a view store?</summary>

A view is a saved query. Every time it is read, the query runs on the current rows.
</details>

<details>
<summary>2. <code>staff_reader</code> may read the view but not <code>employees</code>. Why does reading the view work?</summary>

By default a view reads its tables with the rights of the view's owner, so the reader only needs rights on the view.
</details>

<details>
<summary>3. How does a parameterised query stop SQL injection?</summary>

The statement is parsed first and the value is filled in afterwards. A value cannot change the shape of the query.
</details>

<details>
<summary>4. What does the principle of least privilege ask?</summary>

Then a mistake or a stolen password can reach only a small part of the data.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Hana:** The office screen should show how many people are in each department. Nothing else.

Run all the steps first, then:

1. Create a view `department_headcount` with each department's name and its number of people (departments with nobody included).
2. Create a role `report_reader` (`NOLOGIN`) that can read that view.
3. Make sure `report_reader` cannot read any column of `employees`.

<details>
<summary>Hints</summary>

1. `LEFT JOIN` from `departments`, then `GROUP BY` (Days 17 and 18); `count(e.employee_id)`.
2. `CREATE ROLE …`, `GRANT USAGE ON SCHEMA public TO …`, `GRANT SELECT ON …`.
3. Grant nothing on `employees`: a new role has no rights on it.
</details>

<div data-widget="checks">

*On the website, **Check my work** shows which of these tasks are done.*

</div>

---

<details>
<summary>💻 Run it on your computer (optional)</summary>

The website runs a real PostgreSQL inside your browser, so you need nothing installed.
If you want your own server and have never used Docker, start with [Appendix A](../../appendix/a-docker/README.md). Run the files in order:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day27-views-roles-and-grant/01_view.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day27-views-roles-and-grant/01_view.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for the other files up to `06_…`. (Run Days 1 to 26 first.)
</details>

---

**Vocabulary:** view · role · privilege · `GRANT` · `REVOKE` · least privilege · SQL injection · parameterised query

**Next:** Day 28 — functions, procedures and triggers: who changed this salary?
