# Day 3 — Changing data: INSERT, UPDATE, DELETE

> 🇹🇷 [Bu dersin Türkçesi](README.tr.md)

**Today you will learn:** the three verbs that change rows — `INSERT`, `UPDATE`, `DELETE` — and the habit that matters most of all: what happens when you forget the `WHERE`.

**Code today:** eight short steps. The disasters happen on a **practice copy**, so nothing real is harmed.

---

## 🔁 Remember Day 2

- Every column has a type, and **NULL** means *unknown*.
- We changed a budget with `UPDATE … WHERE …`, typed carefully.

Today we meet everything that changes rows, and how to do it safely.

---

## 📖 The story

The studio is growing: **QA**, **Marketing** and **Finance** are joining. Rows must be added, changed and removed.

> **Emre:** Three new departments. In a spreadsheet you would just type over cells. A database gives us three verbs instead: `INSERT`, `UPDATE` and `DELETE`.
>
> **Hana:** And is there a catch?
>
> **Emre:** One rule: before we change real data, we practise on a copy.
>
> **Marek:** I never need a copy. I always type the `WHERE`.
>
> **Emre:** We'll see.

---

## 🧱 The three verbs

| Verb | What it does | Shape |
|------|--------------|-------|
| `INSERT` | adds new rows | `INSERT INTO table (columns) VALUES (…)` |
| `UPDATE` | changes values in rows that already exist | `UPDATE table SET column = value WHERE …` |
| `DELETE` | removes rows | `DELETE FROM table WHERE …` |

Together with `SELECT` (read) they are known as **CRUD**: Create, Read, Update, Delete.

**The rule to remember:** `UPDATE` and `DELETE` act on **every row that matches the `WHERE`** — and on **every row of the table when there is no `WHERE`**.
Think of *reply-all*: a message meant for one person goes to the whole company.

---

## 🛠️ Build it

Run each step in order (on the website: **Run**, or **Run all steps**) and keep an eye on the **Database panel**: new rows glow green, changed cells yellow, removed rows red.

### Step 1 — INSERT one row

```sql
-- file: 01_insert_one.sql
-- Day 3 / step 1: INSERT one row, naming the columns (QA's budget is not decided yet)
INSERT INTO departments (department_name, floor)
VALUES ('QA', 2);

SELECT * FROM departments;
```

- `INSERT INTO departments (department_name, floor)` names the columns we are filling, and `VALUES ('QA', 2)` gives the values **in the same order**.
- We left `budget` out, so QA's budget is **NULL**: unknown, not decided yet (Day 2).

### Step 2 — several rows at once

```sql
-- file: 02_insert_several.sql
-- Day 3 / step 2: several rows in one INSERT
INSERT INTO departments (department_name, floor, budget) VALUES
    ('Marketing', 1, 90000.00),
    ('Finance',   1, 60000.00);

SELECT * FROM departments;
```

- One `INSERT`, two rows: separate the rows with commas.
- The command prints `INSERT 0 2` — the number at the end is how many rows were added.

### Step 3 — UPDATE with a WHERE

```sql
-- file: 03_update_with_where.sql
-- Day 3 / step 3: UPDATE with a WHERE, and RETURNING to see exactly what changed
UPDATE departments
SET budget = 80000.00
WHERE department_name = 'QA'
RETURNING *;
```

- `SET budget = 80000.00` is what to change; `WHERE department_name = 'QA'` is **which rows**.
- `RETURNING *` is a PostgreSQL extra: it prints the rows that were just changed, so you *see* what you did.
- Look at the count the database printed: **`UPDATE 1`**. One row, as intended. **Always read that number.**

### Step 4 — a practice copy

```sql
-- file: 04_practice_copy.sql
-- Day 3 / step 4: a practice copy, so mistakes are safe
CREATE TABLE departments_practice AS
SELECT * FROM departments;

SELECT count(*) AS rows_in_the_copy FROM departments_practice;
```

- `CREATE TABLE … AS SELECT …` builds a new table from the result of a query: here, a full copy of `departments`, called `departments_practice`.
- Everything we break next, we break **here**.

### Step 5 — the disaster

> **Marek:** I'll set Marketing's budget to zero for now. *(types)* `UPDATE departments_practice SET budget = 0;`
>
> **Hana:** Marek… why is *every* budget zero?
>
> **Marek:** …I forgot the `WHERE`.
>
> **Emre:** On the real table that would have been a very bad Monday. Look at what the database printed: `UPDATE 7`. Seven rows changed. You wanted one.

```sql
-- file: 05_update_without_where.sql
-- Day 3 / step 5: the disaster: an UPDATE with no WHERE (on the practice copy)
UPDATE departments_practice SET budget = 0;

SELECT * FROM departments_practice;
```

- No `WHERE`, so **all 7 rows** changed. Watch the panel: every cell of the `budget` column lights up.
- The real `departments` table is untouched. That is the whole point of the copy.

### Step 6 — DELETE

```sql
-- file: 06_delete.sql
-- Day 3 / step 6: DELETE with a WHERE, and without one (still on the practice copy)
DELETE FROM departments_practice WHERE department_name = 'Marketing';
SELECT count(*) AS rows_left FROM departments_practice;

DELETE FROM departments_practice;
SELECT count(*) AS rows_left FROM departments_practice;
```

- `DELETE FROM … WHERE …` removes only the rows that match: `DELETE 1`, and 6 rows are left.
- `DELETE FROM departments_practice;` with no `WHERE` empties the whole table: `DELETE 6`, and 0 rows are left. Same rule, bigger damage.

### Step 7 — a safety net

```sql
-- file: 07_safety_net.sql
-- Day 3 / step 7: a safety net: try the change, look at it, then undo it
BEGIN;
UPDATE departments SET floor = 1;
SELECT department_name, floor FROM departments;
ROLLBACK;

SELECT department_name, floor FROM departments;
```

- This time the mistake is on the **real** table, and it is harmless.
- `BEGIN` opens a *draft*: nothing is final yet. The `UPDATE` changes all 7 floors — and the `SELECT` inside the draft shows it.
- `ROLLBACK` throws the draft away, and the last `SELECT` proves it: the floors are back as they were. (`COMMIT` would have kept the changes. **Day 22** is all about this.)

### Step 8 — clean up

```sql
-- file: 08_cleanup.sql
-- Day 3 / step 8: clean up the practice copy
DROP TABLE departments_practice;
```

---

## 🛡️ Four habits that save Mondays

1. **Read the count.** `UPDATE 1` when you meant one row. `UPDATE 7` means stop.
2. **SELECT first.** Run `SELECT * FROM departments WHERE …` with the same `WHERE` before you turn it into an `UPDATE` or `DELETE`.
3. **Practise on a copy**, or inside `BEGIN … ROLLBACK`, when the change is big.
4. **Use `RETURNING`** to see exactly which rows you changed.

---

## 🔍 Something is missing — on purpose

`WHERE department_name = 'Art'` finds Art by its **name**. What if two departments had the same name, as in Day 1's challenge? One `UPDATE` would change **both**, and nothing could tell them apart. **Day 4** gives every row an identity of its own.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. What does <code>UPDATE departments SET budget = 0;</code> do?</summary>

It sets the budget of **every row** to 0, because there is no `WHERE`.
</details>

<details>
<summary>2. You meant to change one row, but the database prints <code>UPDATE 7</code>. What now?</summary>

Stop and check the `WHERE`. If you are inside `BEGIN`, `ROLLBACK` undoes it. The number is the first warning you get.
</details>

<details>
<summary>3. Which statement adds a new row?</summary>

`INSERT`. `UPDATE` changes existing rows, `DELETE` removes them, `SELECT` only reads.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

1. Add a **Support** department on floor 1 with a budget of **40000.00**, in one `INSERT` that names all three columns.
2. Marketing moves to **floor 2**. Update it, and check the number the database prints.
3. Finance is closed. Delete it with a `WHERE`, and check the number.
4. Without running it: which rows would `DELETE FROM departments WHERE budget IS NULL;` remove right now? Check your guess with a `SELECT` that uses the same `WHERE` first.

Broke something? **Reset** puts the database back to the start of the day.

<details>
<summary>Hints</summary>

1. `INSERT INTO departments (department_name, floor, budget) VALUES ('Support', 1, 40000.00);`
2. `UPDATE departments SET floor = 2 WHERE department_name = 'Marketing';` should print `UPDATE 1`.
3. `DELETE FROM departments WHERE department_name = 'Finance';` should print `DELETE 1`.
4. Only **Audio** — its budget is still NULL. `budget IS NULL`, never `= NULL` (Day 2).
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day03-changing-data/01_insert_one.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day03-changing-data/01_insert_one.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `08_…`. (Run Days 1 and 2 first: today builds on their table.)
</details>

---

**Vocabulary:** `INSERT` · `UPDATE` · `DELETE` · `WHERE` · row count (`UPDATE 7`) · `RETURNING` · `CREATE TABLE … AS` · `BEGIN` · `ROLLBACK` · CRUD

**Next:** Day 4 — the primary key and `IDENTITY`: telling rows apart.
