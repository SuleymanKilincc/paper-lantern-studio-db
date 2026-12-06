# Day 4 — Primary key and IDENTITY

> 🇹🇷 [Bu dersin Türkçesi](README.tr.md)

**Today you will learn:** why every row needs an identity of its own — the **primary key** — and how `IDENTITY` hands out the numbers so that nobody has to.

**Code today:** five short steps and two errors that happen on purpose.

---

## 🔁 Remember Day 3

- `UPDATE` and `DELETE` find rows with a `WHERE`, by what the rows **contain**.
- We ended on a worry: what if two departments have the **same name**? One `UPDATE` would change both.

Today we make that worry impossible.

---

## 📖 The story

The studio has a new tester: **Priya**, the QA lead. She is paid to break things, and she has already started.

> **Priya:** I added the Art department a second time. Nothing complained.
>
> **Hana:** Art is *my* department! Which of the two is the real one?
>
> **Marek:** Just delete the second one.
>
> **Emre:** Which one is the second? They are identical. As far as the table knows, they are the same row twice, and it cannot tell them apart.
>
> **Priya:** So it is the table's fault, not mine.
>
> **Emre:** Fair. Every row needs a name tag that only *it* wears.

---

## 🧱 What is a primary key?

A **primary key** is a column whose value **identifies one row, and only that row**. PostgreSQL guarantees two things about it:

| Guarantee | Meaning |
|-----------|---------|
| **Unique** | no two rows can have the same key |
| **Not NULL** | every row has one: an unknown identity makes no sense |

Think of a student number: two students may share a name, but never a number.

A good key is also **short**, **never changes**, and **means nothing** beyond identifying the row. The department's name is a poor key: names are typed by people, repeat by mistake, and change ("Game Design" becomes "Design"). So we add a column whose only job is to be the key. It is called a **surrogate key**: a stand-in identity.

### Who hands out the numbers?

If people type the numbers, two people hiring at the same moment will both type `7`. So we let the database do it: **`GENERATED ALWAYS AS IDENTITY`** makes PostgreSQL give each new row the next number, and nobody else may.
(Older tutorials use `SERIAL` for the same job; `IDENTITY` is the modern, standard way.)

---

## 🛠️ Build it

Run each step in order (on the website: **Run**, or **Run all steps**) and watch the **Database panel**.

### Step 1 — the problem

```sql
-- file: 01_duplicate_trouble.sql
-- Day 4 / step 1: the problem: two rows that look exactly the same
INSERT INTO departments (department_name, floor, budget)
VALUES ('Art', 2, 180000.00);

SELECT * FROM departments WHERE department_name = 'Art';
```

- Same name, same floor, same budget. PostgreSQL accepted it without a word: nothing told it that a department must be unique.

### Step 2 — "change the second one"

```sql
-- file: 02_which_one.sql
-- Day 4 / step 2: "change the second one"... but which one is the second?
UPDATE departments SET budget = 200000.00 WHERE department_name = 'Art';

SELECT * FROM departments WHERE department_name = 'Art';
```

- `UPDATE 2`: **both** rows changed. A `WHERE` on the name cannot pick one of two identical rows.

### Step 3 — give every row an identity

```sql
-- file: 03_add_identity_pk.sql
-- Day 4 / step 3: give every row an identity of its own
ALTER TABLE departments
    ADD COLUMN department_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY;

SELECT department_id, department_name, floor, budget
FROM departments
ORDER BY department_id;
```

- `ADD COLUMN department_id INTEGER` adds the new column.
- `GENERATED ALWAYS AS IDENTITY` fills it automatically: PostgreSQL numbered **all eight existing rows** itself, 1 to 8.
- `PRIMARY KEY` makes it unique and not-NULL. Look at the panel: the column has a 🔑 now, and the "no primary key yet" note is gone.
- `ORDER BY department_id` sorts the answer by that number. (A table has no order of its own; Day 15 covers sorting properly.)
- The two Art rows now have **different** ids: they are two distinct rows at last.

### Step 4 — now we can point at one row

```sql
-- file: 04_delete_one_art.sql
-- Day 4 / step 4: now we can point at exactly one row: the one with the larger id
DELETE FROM departments
WHERE department_id = (SELECT max(department_id) FROM departments WHERE department_name = 'Art');

SELECT department_id, department_name, budget
FROM departments
ORDER BY department_id;
```

- The inner `SELECT max(department_id) …` finds the larger of the two Art ids, and the `DELETE` removes only that row: `DELETE 1`. (A question inside a question is called a *subquery*; Day 19 explains them.)
- From now on, **`WHERE department_id = 7`** can only ever mean one row.

### Step 5 — numbers hand themselves out

```sql
-- file: 05_identity_in_action.sql
-- Day 4 / step 5: new rows get their number automatically
INSERT INTO departments (department_name, floor, budget)
VALUES ('Production', 1, 70000.00)
RETURNING department_id, department_name;
```

- We did **not** mention `department_id`, and the new row got one anyway. `RETURNING` shows it.
- It is **9**, not 8: id 8 belonged to the row we deleted, and the numbering never goes back. **Gaps in ids are normal.** An id is a label, not a counter of how many rows exist.

### Step 6 — nobody types ids by hand *(fails on purpose)*

```sql
INSERT INTO departments (department_id, department_name, floor)
VALUES (99, 'Manual', 1);
```

- PostgreSQL refuses: *cannot insert a non-DEFAULT value into column "department_id"*. The column is `GENERATED ALWAYS`, so the database alone decides the numbers. That is exactly what stops two people from typing the same one.

### Step 7 — the key refuses duplicates *(fails on purpose)*

```sql
INSERT INTO departments (department_id, department_name, floor)
OVERRIDING SYSTEM VALUE
VALUES (1, 'Duplicate', 1);
```

- `OVERRIDING SYSTEM VALUE` is the deliberate override for step 6, so now we may type an id — and id `1` already exists.
- The **primary key** answers: *duplicate key value violates unique constraint "departments_pkey"*. This is what the primary key is *for*: a mistake is turned into an error, before it can spoil the data.

---

## 🔍 Something is missing — on purpose

We now have **departments** with identities. But the studio has **people**, and every person belongs to a department. How does a person row point at *its* department row? With the very ids we just created. **Day 5** introduces the foreign key.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. What two things does a primary key guarantee for every row?</summary>

It is **unique** (no two rows share it) and **not NULL** (every row has one).
</details>

<details>
<summary>2. After deleting the duplicate Art row, the next new department got id 9, not 8. Is that a problem?</summary>

No. An id is a label, not a counter: it only has to identify the row. Gaps are normal, and the numbering never goes back to reuse a number.
</details>

<details>
<summary>3. What happens if you try to insert a row whose primary key already exists?</summary>

PostgreSQL refuses with *duplicate key value violates unique constraint*, and the table stays unchanged.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

1. Add a **Management** department on floor 1 with a budget of **150000.00**. Do **not** give it an id. Which id does it get?
2. Find the id of the **Art** row with a `SELECT`, then use it to set Art's budget to **190000.00** with `WHERE department_id = …`.
3. Run Step 6 and Step 7 yourself and read both messages. Which part of the schema is responsible for each?
4. Try `INSERT INTO departments (department_name, floor) VALUES (NULL, 1);`. It works. What does that tell you about the `department_name` column? (Day 7 fixes it.)

<details>
<summary>Hints</summary>

1. `INSERT INTO departments (department_name, floor, budget) VALUES ('Management', 1, 150000.00) RETURNING department_id;`
2. `SELECT department_id FROM departments WHERE department_name = 'Art';` then `UPDATE departments SET budget = 190000.00 WHERE department_id = <that id>;`
3. Step 6: the `GENERATED ALWAYS` identity. Step 7: the `PRIMARY KEY`.
4. Only `department_id` is protected so far. `department_name` accepts NULL: nobody told the schema it must not.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day04-primary-key/01_duplicate_trouble.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day04-primary-key/01_duplicate_trouble.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `05_…`. (Run Days 1 to 3 first: today builds on their table.)
</details>

---

**Vocabulary:** primary key · unique · `NOT NULL` · surrogate key · `GENERATED ALWAYS AS IDENTITY` · `SERIAL` · `OVERRIDING SYSTEM VALUE` · duplicate key error · subquery

**Next:** Day 5 — relationships: the foreign key, and the studio's first employees.
