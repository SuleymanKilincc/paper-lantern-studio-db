# Day 28 — Functions and triggers: who changed this salary?

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to save a calculation as a **function**, an action as a **procedure**, and how a **trigger** reacts to a change by itself, for example to keep an **audit** trail.

**Code today:** six steps and two errors on purpose.

---

## 🔁 Remember Days 7, 22 and 27

- Day 7: a constraint is a rule the database enforces for everybody.
- Day 22: the statements of one transaction succeed or fail together.
- Day 27: privileges decide who may change a salary.

---

## 📖 The story

> **Ingrid:** Kenji's salary is not the number in my folder. Who changed it?
>
> **Marek:** Not me. Probably not me.
>
> **Priya:** The table knows what the salary is. It does not remember what it was.
>
> **Emre:** Then the database should write it down itself. People forget; a rule does not.

---

## 🧠 Code that lives next to the data

![An update fires a trigger that writes an audit row](trigger.svg)

A **function** takes arguments and returns a value; a query can use it anywhere a value fits. A **procedure** is an action you `CALL`. Both are stored **inside** the database.

A **trigger** is a function that nobody calls: the database runs it when a row is inserted, updated or deleted. Inside it, `OLD` is the row before the change and `NEW` the row after it.

---

## 🛠️ The steps

### Step 1 — a function in SQL

```sql
-- file: 01_sql_function.sql
-- Day 28 / step 1: give a calculation a name
CREATE FUNCTION yearly_salary(monthly numeric)
RETURNS numeric
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT monthly * 12
$$;

SELECT full_name, salary, yearly_salary(salary) AS per_year
FROM employees
WHERE employee_id BETWEEN 1 AND 6
ORDER BY employee_id;
```

- The body sits between `$$` marks, so quotes inside it need no care. `IMMUTABLE` promises that the same input always gives the same output.
- `NULL` in, `NULL` out: the founders have no recorded salary.

### Step 2 — a function in PL/pgSQL

```sql
-- file: 02_plpgsql_function.sql
-- Day 28 / step 2: PL/pgSQL adds variables, IF and errors
CREATE FUNCTION salary_band(monthly numeric)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
    IF monthly IS NULL THEN
        RETURN 'not recorded';
    ELSIF monthly < 2500 THEN
        RETURN 'starter';
    ELSIF monthly < 4000 THEN
        RETURN 'middle';
    END IF;
    RETURN 'senior';
END
$$;

SELECT salary_band(salary) AS band, count(*) AS people
FROM employees
GROUP BY salary_band(salary)
ORDER BY band;
```

- **PL/pgSQL** is PostgreSQL's own language: SQL plus variables, `IF`, loops and errors.

### Step 3 — a procedure with a rule

```sql
-- file: 03_procedure.sql
-- Day 28 / step 3: a procedure does something, with the rules built in
CREATE PROCEDURE give_raise(p_employee_id integer, p_percent numeric)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_percent IS NULL OR p_percent <= 0 OR p_percent > 30 THEN
        RAISE EXCEPTION 'raise must be between 0 and 30 percent, got %', p_percent;
    END IF;

    UPDATE employees
    SET salary = round(salary * (1 + p_percent / 100), 2)
    WHERE employee_id = p_employee_id AND salary IS NOT NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'no employee % with a recorded salary', p_employee_id;
    END IF;
END
$$;

CALL give_raise(4, 5);

SELECT full_name, salary FROM employees WHERE employee_id = 4;
```

- `give_raise` refuses a silly percentage and an employee without a salary. Every program that uses it gets the same rules.
- `IS NULL` is there on purpose: `NULL <= 0` is unknown, not true (Day 2). Without it, `CALL give_raise(4, NULL)` would set the salary to NULL.
- `RAISE EXCEPTION` stops the whole statement, and with it the transaction.

### Step 4 — a place for the notes

```sql
-- file: 04_audit_table.sql
-- Day 28 / step 4: a place to write down every salary change
CREATE TABLE salary_audit (
    audit_id    integer       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    employee_id integer       NOT NULL REFERENCES employees (employee_id),
    old_salary  numeric(10,2),
    new_salary  numeric(10,2),
    changed_by  text          NOT NULL DEFAULT current_user,
    changed_at  timestamptz   NOT NULL DEFAULT now()
);
```

- An **audit table** only grows: who, when, from what, to what.

### Step 5 — the trigger

```sql
-- file: 05_trigger.sql
-- Day 28 / step 5: the database writes the note itself, whoever changes the salary
CREATE FUNCTION log_salary_change()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO salary_audit (employee_id, old_salary, new_salary)
    VALUES (OLD.employee_id, OLD.salary, NEW.salary);
    RETURN NEW;
END
$$;

CREATE TRIGGER salary_change_log
AFTER UPDATE OF salary ON employees
FOR EACH ROW
WHEN (OLD.salary IS DISTINCT FROM NEW.salary)
EXECUTE FUNCTION log_salary_change();
```

- `AFTER UPDATE OF salary` … `FOR EACH ROW` runs once for every changed row; `WHEN` skips rows whose salary stayed the same.
- The note is written in the **same transaction** as the change. If the change is rolled back, so is the note.

### Step 6 — try it

```sql
-- file: 06_who_changed_it.sql
-- Day 28 / step 6: three changes, three notes: nobody had to remember
CALL give_raise(7, 10);

UPDATE employees SET salary = salary + 100 WHERE employee_id IN (13, 14);

-- the same value again is not a change, so nothing is written
UPDATE employees SET salary = salary WHERE employee_id = 8;

SELECT a.audit_id, e.full_name, a.old_salary, a.new_salary
FROM salary_audit AS a
JOIN employees AS e ON e.employee_id = a.employee_id
ORDER BY a.audit_id;
```

- Kenji's raise in step 3 is **not** in the list: it happened before the trigger existed. An audit starts on the day you set it up.
- The columns `changed_by` and `changed_at` are filled too; select them to see your own user and time.
- A real system would also stop people from editing the audit table: give nobody `UPDATE` or `DELETE` on it (Day 27).

---

## 🚫 Two statements that fail *(on purpose)*

A raise that is too large:

```sql
CALL give_raise(4, 90);
```

- *raise must be between 0 and 30 percent, got 90*. That is our own message, from `RAISE EXCEPTION`.

A procedure used like a function:

```sql
SELECT give_raise(4, 5);
```

- *give_raise(integer, integer) is a procedure*. The hint says it: use `CALL`.

---

## 🔍 Something is missing — on purpose

Now the game needs to store each player's save file. Every game version adds new things to it: keys, kites, settings. Adding a column for each would never end. That is **Day 29**: JSONB.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. How does a procedure differ from a function here?</summary>

A function returns a value that a query uses. A procedure is an action you call.
</details>

<details>
<summary>2. Why is a trigger better than asking every program to write the audit row?</summary>

The rule lives next to the data, so a script, an app and a person at a keyboard are all recorded.
</details>

<details>
<summary>3. In an <code>UPDATE</code> trigger, what are <code>OLD</code> and <code>NEW</code>?</summary>

`OLD` is the row as it was, `NEW` is the row as it will be.
</details>

<details>
<summary>4. What is a risk of putting much logic into triggers?</summary>

A simple `UPDATE` may then do surprising things and be slow for no visible reason. Keep triggers small.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Ingrid:** Nobody gets a pay cut by accident. Not even by me.

Run all the steps first, then:

1. Write a function `headcount(department_name text)` that returns the number of people in that department.
2. Create a trigger `no_pay_cut` that runs **before** an update of `salary` on `employees`.
3. Its function must refuse a lower salary with `RAISE EXCEPTION`. Test it, and check that a raise still works.

<details>
<summary>Hints</summary>

1. `LANGUAGE sql`, `RETURNS bigint`, a join and `count(*)`.
2. `CREATE TRIGGER no_pay_cut BEFORE UPDATE OF salary ON employees FOR EACH ROW EXECUTE FUNCTION …;`
3. `IF NEW.salary < OLD.salary THEN RAISE EXCEPTION '…'; END IF; RETURN NEW;`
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day28-functions-and-triggers/01_sql_function.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day28-functions-and-triggers/01_sql_function.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for the other files up to `06_…`. (Run Days 1 to 27 first.)
</details>

---

**Vocabulary:** function · procedure · `CALL` · PL/pgSQL · exception · trigger · `OLD` / `NEW` · audit trail

**Next:** Day 29 — JSONB, NoSQL and CAP: save files and the leaderboard.
