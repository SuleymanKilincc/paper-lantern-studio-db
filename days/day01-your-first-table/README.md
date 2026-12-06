# Day 1 — Your first table

> 🇹🇷 [Bu dersin Türkçesi](README.tr.md)

**Today you will learn:** the four words every table is made of — *table, row, column, value* — the difference between a table's **shape** and its **content**, and how to ask for only the part of a table you need.

**Code today:** a handful of short SQL statements, built up one at a time.

---

## 🔁 Remember Day 0

- **Data** is raw facts (`42`); it becomes **information** when it keeps its context (*Ayşe reached level 42*).
- A **database** keeps data organised so it can be found, changed and shared safely.
- The **DBMS** — PostgreSQL — is the librarian who manages it, and **SQL** is how we ask the librarian.

Today we meet the shelves: **tables**.

---

## 📖 The story

Paper Lantern Studio has just been founded by **Emre** (programmer), **Marek** (game designer) and **Hana** (artist).
Nobody has been hired yet, so the first evening they plan the studio's departments on a whiteboard. The next morning:

> **Hana:** I wrote all our departments on the whiteboard last night… and the cleaner wiped it! 😩
>
> **Marek:** Programming, Game Design, Art, Audio. I think that was all of them?
>
> **Emre:** A whiteboard forgets. Let's put the list into a database — and build it properly, one column at a time.

---

## 🧱 The anatomy of a table

A **relational database** keeps data in **tables**. By the end of today the studio's first table will look like this:

![The departments table: a column, a row and a value labelled](anatomy.svg)

| Term | Also called | In the picture |
|------|-------------|----------------|
| **Table** | relation | the whole grid: `departments` |
| **Row** | record, tuple | everything about one department, e.g. `Art, 2` |
| **Column** | attribute, field | one kind of fact that every row has, e.g. `floor` |
| **Value** | cell | one fact about one row, e.g. `Art` |

Two rules that make a table different from a whiteboard:

1. **Every row has the same columns.** You cannot give only the Art department a "favourite colour" box — that column exists for every row or for none.
2. **Every column holds one kind of value.** `floor` holds whole numbers, `department_name` holds text, and this is decided *before* any data arrives.

The second rule is the difference between **schema** and **data**: the schema is the shape (the table's name, its columns and their types — empty, labelled shelves); the data is the rows we put on those shelves.

---

## 🛠️ Build it, one column at a time

Run each step in order. On the website, press **Run** under each block (or **Run all steps** at the top).

### Step 1 — a table with one column

```sql
-- file: 01_create_departments.sql
-- Day 1 / step 1: a table with a single column
CREATE TABLE departments (
    department_name  VARCHAR(50)
);
```

- `CREATE TABLE departments` — make a new, empty table called `departments`.
- Inside the brackets is the list of **columns**: a name, then a **data type**. `VARCHAR(50)` means text of up to 50 characters. (Day 2 is all about types.)
- The table now exists but has **zero rows**: a shelf, no books.

### Step 2 — four rows

```sql
-- file: 02_add_departments.sql
-- Day 1 / step 2: four rows, one value each
INSERT INTO departments (department_name) VALUES
    ('Programming'),
    ('Game Design'),
    ('Art'),
    ('Audio');
```

- `INSERT INTO departments (department_name)` — add rows, filling this column.
- Each `( ... )` after `VALUES` is **one row**. Four brackets, four records.
- Text goes inside single quotes: `'Art'`.

### Step 3 — look at it

```sql
-- file: 03_look_at_departments.sql
-- Day 1 / step 3: look at everything in the table
SELECT * FROM departments;
```

- `SELECT` asks a question, `*` means "all columns", `FROM departments` says which table.
- The answer is itself a small table: 4 rows × 1 column.

### Step 4 — a new question, a new column

> **Marek:** We have two floors. Which department sits where?
>
> **Emre:** The table has no place for that yet. Let's give it one.

The table needs a new kind of fact, so we change its **shape**:

```sql
-- file: 04_add_floor_column.sql
-- Day 1 / step 4: the schema grows a new column
ALTER TABLE departments ADD COLUMN floor INTEGER;

SELECT * FROM departments;
```

- `ALTER TABLE ... ADD COLUMN floor INTEGER` — add a column of whole numbers to an existing table.
- Look at the result: the rows are still there, but every `floor` is **`NULL`**. NULL means *"no value — we don't know yet"*. It is not zero and not an empty text. (Day 2 explains NULL properly.)
- The schema changed while the data stayed. **Shape and content are separate things, and the shape can grow over time.**

### Step 5 — fill in the floors

```sql
-- file: 05_fill_floors.sql
-- Day 1 / step 5: fill the new column, one department at a time
UPDATE departments SET floor = 1 WHERE department_name = 'Programming';
UPDATE departments SET floor = 1 WHERE department_name = 'Game Design';
UPDATE departments SET floor = 2 WHERE department_name = 'Art';
UPDATE departments SET floor = 2 WHERE department_name = 'Audio';

SELECT * FROM departments;
```

- `UPDATE departments SET floor = 1` — change the value of `floor` …
- `WHERE department_name = 'Programming'` — … but only in the rows where this is true.
- Without the `WHERE`, *every* row would get the same floor. That mistake has a whole lesson of its own on Day 3.

---

## 🔎 Asking for part of a table

`SELECT *` returns everything. Most of the time you only need a part — and there are exactly two ways to cut a table:

![Choosing columns cuts the table vertically, choosing rows cuts it horizontally](slicing.svg)

### Step 6 — only one column

```sql
-- file: 06_one_column.sql
-- Day 1 / step 6: only one column
SELECT department_name FROM departments;
```

Instead of `*`, name the column you want. Every row comes back, with fewer columns: a **vertical cut**.

### Step 7 — the columns you want, in the order you want

```sql
-- file: 07_choose_columns.sql
-- Day 1 / step 7: the columns you want, in the order you want
SELECT floor, department_name FROM departments;
```

The answer has the columns in the order you wrote them, not the order in the table.

### Step 8 — only some rows

```sql
-- file: 08_choose_rows.sql
-- Day 1 / step 8: only some rows
SELECT * FROM departments WHERE floor = 2;
```

`WHERE` keeps only the rows for which the condition is true: a **horizontal cut**. (Filtering gets a whole lesson on Day 15.)

Every answer is a table again, so the two cuts can be combined: `SELECT department_name FROM departments WHERE floor = 2;`

On the website, hover over (or tap) any result: the row and the column under your finger light up and are named.

---

## 🔍 Something is missing — on purpose

We never told PostgreSQL how to tell two departments apart.
Nothing stops us from adding a second `Art` on floor 2, or a row with no name at all — and then `WHERE department_name = 'Art'` would change both.
A whiteboard has the same weakness. We will fix it on Day 4 — try the challenge below to see the problem for yourself first.

---

## 💭 Think about it

Answer each in one sentence before opening the answer.

<div data-widget="quiz">

<details>
<summary>1. Is <code>floor</code> a row or a column? What about <code>Game Design, 1</code>?</summary>

`floor` is a column: an attribute every department has. `Game Design, 1` is a row: one record, everything about a single department.
</details>

<details>
<summary>2. After Step 4, why was <code>floor</code> NULL for every department?</summary>

The column was added after the rows existed, and nobody had told the database any floors yet. NULL is how a database says "no value here — unknown".
</details>

<details>
<summary>3. What is the difference between <code>SELECT department_name FROM departments</code> and <code>SELECT * FROM departments WHERE floor = 2</code>?</summary>

The first chooses **columns** (all rows, one column). The second chooses **rows** (all columns, only the rows on floor 2).
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

1. The studio needs a **QA** (testing) department on floor 2. Add it with a single `INSERT` that fills both columns, then look at the table again.
2. Run Step 2 a second time. Does PostgreSQL complain? What does the table look like now? Why is this a problem?
3. Try to add a department whose floor is `'second'`. Read the error message. Which part of the schema protected you?
4. Write one query that returns only the **names** of the departments on floor **1**.

<details>
<summary>Hints</summary>

1. `INSERT INTO departments (department_name, floor) VALUES ('QA', 2);`
2. It is accepted. Now there are two Programmings, two Arts…, and nothing can tell the copies apart. That is Day 4's problem.
3. The column type `INTEGER` rejects text. The schema is already a small rule.
4. Combine both cuts: name the column after `SELECT`, put the condition after `WHERE`.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day01-your-first-table/01_create_departments.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day01-your-first-table/01_create_departments.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `08_…`.
</details>

---

**Vocabulary:** table (relation) · row (record, tuple) · column (attribute, field) · value (cell) · schema · data type · NULL · `CREATE TABLE` · `INSERT` · `ALTER TABLE` · `UPDATE` · `SELECT` · `WHERE`

**Next:** Day 2 — data types and NULL: what kind of value can go into a column, and what "unknown" really means.
