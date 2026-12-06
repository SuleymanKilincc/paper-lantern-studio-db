# Day 2 — Data types and NULL

> 🇹🇷 [Bu dersin Türkçesi](README.tr.md)

**Today you will learn:** the everyday data types, why money is never stored as a "float", and what **NULL** really means — *unknown* is not zero and not empty.

**Code today:** short SQL steps that build on yesterday's `departments` table.

---

## 🔁 Remember Day 1

- A table is rows and columns, and **every column holds one kind of value** — decided in the schema before any data arrives.
- `ALTER TABLE … ADD COLUMN` changes a table's **shape**; a new column starts out **NULL** for the rows that already exist.

Today we look closely at both: what "one kind of value" means (the **data type**), and what that mysterious NULL is.

---

## 📖 The story

The studio has its first accountant: **Ingrid**, who has just joined and is opening the budget spreadsheet for the first time.

> **Ingrid:** I'm keeping the books from today. I tested your sheet: 0.1 + 0.2 gives 0.30000000000000004. Not 0.3.
>
> **Emre:** Spreadsheets and most programs store decimals in a way that is only *approximately* right. For games that's fine. For money it isn't.
>
> **Marek:** Whatever. Audio's budget isn't decided yet, so I'll type 0 so the cell isn't empty.
>
> **Ingrid:** Zero is a number. It says "Audio gets nothing". Unknown is not the same as nothing.
>
> **Emre:** The database has a value for exactly that. Let's do both properly.

---

## 🧱 The everyday data types

Every column has a **data type**: the kind of value it may hold. PostgreSQL rejects anything else, before it can spoil your data.

| Type | Holds | Example | Use it for |
|------|-------|---------|------------|
| `INTEGER` | whole numbers | `42` | counts, floors, ids |
| `NUMERIC(p, s)` | **exact** decimals | `1234.50` | money, anything that must add up to the cent |
| `DOUBLE PRECISION` | approximate decimals ("floats") | `0.30000000000000004` | measurements — **never money** |
| `VARCHAR(n)` | text up to *n* characters | `'Art'` | names with a sensible limit |
| `TEXT` | text of any length | `'Any length…'` | free-form text |
| `DATE` | a calendar day | `'2026-01-15'` | opening days, birthdays |
| `TIMESTAMP` | a day and a time | `'2026-01-15 09:30:00'` | when something happened |
| `BOOLEAN` | true or false | `TRUE` | yes/no facts |

Choose the type by what the value **means**, not by what is easiest to type.

---

## 🛠️ Build it

Run each step in order. On the website, press **Run** under each block (or **Run all steps** at the top) and watch the **Database panel**: it shows the types of every column.

### Step 1 — the float trap

```sql
-- file: 01_float_trap.sql
-- Day 2 / step 1: why money is never stored as a "float"
SELECT 0.1::double precision + 0.2::double precision                         AS float_sum,
       0.1::numeric + 0.2::numeric                                           AS numeric_sum,
       0.1::double precision + 0.2::double precision = 0.3::double precision AS float_is_exact,
       0.1::numeric + 0.2::numeric = 0.3::numeric                            AS numeric_is_exact;
```

- `::double precision` and `::numeric` tell PostgreSQL which type to treat the number as.
- Computers keep a `double precision` number in **binary**. Just as ⅓ cannot be written exactly with decimal digits, `0.1` cannot be written exactly in binary: the tiny error shows up in the sum, and `0.3` is *not equal* to it.
- `NUMERIC` stores the decimal digits themselves, so `0.1 + 0.2` is exactly `0.3`. It is a little slower, and that is the price of getting every cent right.

### Step 2 — a tour of the types

```sql
-- file: 02_type_tour.sql
-- Day 2 / step 2: one column for each everyday type (a scratch table we will throw away)
CREATE TABLE type_tour (
    a_whole_number   INTEGER,
    a_short_text     VARCHAR(20),
    any_length_text  TEXT,
    an_exact_number  NUMERIC(10,2),
    a_date           DATE,
    a_moment         TIMESTAMP,
    yes_or_no        BOOLEAN
);

INSERT INTO type_tour VALUES
    (42, 'Art', 'Any length, no limit', 1234.50, '2026-01-15', '2026-01-15 09:30:00', TRUE);

SELECT * FROM type_tour;
```

- One column of each everyday type, one row of values, and then we look at it.
- In the Database panel, read the type next to every column name: `integer`, `varchar(20)`, `text`, `numeric(10,2)`, `date`, `timestamp`, `boolean`.
- `NUMERIC(10,2)` means *10 digits in total, 2 of them after the decimal point*. That is why `1234.50` keeps its trailing zero.

### Step 3 — throw it away

```sql
-- file: 03_drop_type_tour.sql
-- Day 2 / step 3: throw the scratch table away
DROP TABLE type_tour;
```

- `DROP TABLE` deletes a table **and all its rows**. Watch the panel: the table disappears in red.
- There is no undo here. (Day 22 shows the safety net databases do have.)

### Step 4 — the first budgets

```sql
-- file: 04_add_budget.sql
-- Day 2 / step 4: the first budgets (Audio's is not decided yet)
ALTER TABLE departments ADD COLUMN budget NUMERIC(12,2);

UPDATE departments SET budget = 250000.00 WHERE department_name = 'Programming';
UPDATE departments SET budget = 120000.50 WHERE department_name = 'Game Design';
UPDATE departments SET budget = 180000.00 WHERE department_name = 'Art';

SELECT * FROM departments;
```

- `NUMERIC(12,2)`: up to 12 digits, 2 of them cents, so budgets up to 9,999,999,999.99.
- Three departments get a budget. **Audio does not**, because nobody has decided yet. Its `budget` stays **`NULL`**.
- Notice that Audio jumped to the top of the result. A table has **no built-in order**: PostgreSQL returns rows in whatever order is convenient. Day 15 shows how to ask for an order on purpose.

---

## 🧠 NULL is not zero, and not empty

| Value | What it says | Example at the studio |
|-------|--------------|-----------------------|
| `0` | a **known** amount: none | "Audio's budget is 0 — it gets nothing" |
| `''` (empty text) | a **known** text that happens to be empty | "we asked for a nickname: they have none" |
| `NULL` | **unknown** (or not applicable, or not yet known) | "Audio's budget has not been decided" |

Think of two drawers. An **empty drawer** is 0: you looked, nothing is in it. A drawer **nobody has opened** is NULL: you cannot say anything about it.

### Step 5 — what NULL does to arithmetic

```sql
-- file: 05_null_is_not_zero.sql
-- Day 2 / step 5: what NULL does to arithmetic
SELECT department_name,
       budget,
       budget + 1000   AS plus_a_thousand,
       budget IS NULL  AS budget_unknown
FROM departments;
```

- `budget + 1000` is `NULL` for Audio: *unknown plus a thousand is still unknown*. NULL spreads through every calculation it touches.
- `budget IS NULL` is the way to **ask** whether a value is unknown. It answers `true` or `false`, never "unknown".

### Step 6 — asking about NULL

```sql
-- file: 06_asking_about_null.sql
-- Day 2 / step 6: asking about NULL, the wrong way and the right way
SELECT department_name FROM departments WHERE budget = NULL;
SELECT department_name FROM departments WHERE budget IS NULL;
```

- The **first** query returns **no rows**, even though Audio's budget *is* NULL.
- Why? `budget = NULL` asks "is an unknown value equal to unknown?" — and the honest answer is "unknown". `WHERE` keeps only the rows where the condition is **true**, so nothing passes.
- The **second** query uses `IS NULL` and finds Audio. **Use `IS NULL`, never `= NULL`.** (Day 15 has more NULL traps.)

### Step 7 — precision and scale

```sql
-- file: 07_precision_and_scale.sql
-- Day 2 / step 7: precision and scale
SELECT 1234.567::numeric(12,2) AS rounded_to_cents,
       12.5::numeric(12,2)     AS padded_with_zeros;
```

- `NUMERIC(12,2)` **rounds** to two decimals when it stores: `1234.567` becomes `1234.57`, and `12.5` is kept as `12.50`.

---

## 🔍 Something is missing — on purpose

We changed values with `UPDATE … WHERE …`, typed carefully, one department at a time. What happens when someone forgets the `WHERE`? **Day 3** breaks things on purpose — on a safe copy — and shows how to not break them for real.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. Which type is right for a department's budget?</summary>

`NUMERIC(12,2)`. It is exact, so the cents always add up. `DOUBLE PRECISION` is approximate, `VARCHAR` cannot be added up, and `INTEGER` would lose the cents.
</details>

<details>
<summary>2. What does <code>SELECT department_name FROM departments WHERE budget = NULL</code> return?</summary>

No rows. Comparing with NULL gives "unknown", and `WHERE` keeps only the rows where the condition is true. Use `IS NULL`.
</details>

<details>
<summary>3. What is <code>100000 + NULL</code>?</summary>

`NULL`. An unknown amount plus anything is still unknown.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

1. Audio's budget is finally decided: **95000.75**. Update it, then look at the table.
2. Add a column `head_name VARCHAR(50)` for each department's head and leave it empty. Which value do the rows show, and why is that the right choice here?
3. Predict first, then run: `SELECT 100000 + NULL;` and `SELECT NULL = NULL;`. What do you get? Explain it in one sentence.
4. Try `UPDATE departments SET budget = 'a lot' WHERE department_name = 'Art';`. Read the error. Which part of the schema protected you?

<details>
<summary>Hints</summary>

1. `UPDATE departments SET budget = 95000.75 WHERE department_name = 'Audio';`
2. `ALTER TABLE departments ADD COLUMN head_name VARCHAR(50);` — every row shows `NULL`: nobody has been named head yet, which is *unknown*, not an empty name.
3. Both give `NULL`. Even `NULL = NULL` is unknown: two unknown values are not known to be equal.
4. The type `NUMERIC` rejects text. The schema is already a rule.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day02-types-and-null/01_float_trap.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day02-types-and-null/01_float_trap.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `07_…`. (Run Day 1's files first: today builds on its table.)
</details>

---

**Vocabulary:** data type · `INTEGER` · `NUMERIC(p, s)` · floating point · `VARCHAR` · `TEXT` · `DATE` · `TIMESTAMP` · `BOOLEAN` · `NULL` · `IS NULL` · `DROP TABLE`

**Next:** Day 3 — changing data: `INSERT`, `UPDATE`, `DELETE`, and the morning Marek forgot the `WHERE`.
