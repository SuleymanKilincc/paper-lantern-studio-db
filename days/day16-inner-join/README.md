# Day 16 — INNER JOIN: who works on which game?

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to read data that lives in **several tables** at once. You already used `JOIN` as a magic word on Days 5, 9 and 10. Today you will see *what it really does*, why the result sometimes has too many rows (or too few), and how to read a join in your head.

**Code today:** five steps and two errors on purpose.

---

## 🔁 Remember Days 5, 9 and 13

- Day 5: a **foreign key** is only a number that points at a row in another table.
- Day 9: `assignments` sits between `employees` and `games`: one row per "this person works on this game".
- Day 13: we cut tables apart so every fact lives in one place. Today we put the pieces back together, **when we ask a question**.

---

## 📖 The story

The publisher wants a credits page, and Hana wants a poster for the office wall: *who works on which game, and how many hours?*

> **Marek:** Easy. People are in one table, games in another. I put them next to each other: `SELECT * FROM employees, games;`
>
> **Priya:** That says 30 rows. We are 15 people and 2 games.
>
> **Marek:** So everyone works on every game?
>
> **Emre:** No. SQL has just made *every possible pair*. 15 times 2 is 30. A join starts exactly like that, and then keeps only the pairs that really belong together.
>
> **Hana:** And what says which pairs belong together?
>
> **Emre:** The numbers. `assignments` already holds them.

---

## 🧠 How to read a join

![Employees, assignments and games, connected by matching numbers](join-pairs.svg)

Read a join as three moves:

1. **Pair up** the rows of the tables in every possible way.
2. **Keep** only the pairs where the `ON` condition is **true**.
3. Then `WHERE`, `ORDER BY` and the rest work on what is left, as on Day 15.

An **INNER JOIN** keeps only the *complete* matches. A row that finds no partner (Lucas in the picture) leaves no trace in the result.

---

## 🛠️ The steps

### Step 1 — every pair, then the true pairs

```sql
-- file: 01_every_pair.sql
-- Day 16 / step 1: a join starts from EVERY possible pair of rows, then keeps the ones that match

-- all combinations of people, games and assignment rows (15 x 2 x 9)
SELECT count(*) AS all_combinations
FROM employees CROSS JOIN games CROSS JOIN assignments;

-- keep only the combinations where the numbers agree
SELECT count(*) AS true_pairs
FROM employees AS e CROSS JOIN games AS g CROSS JOIN assignments AS a
WHERE a.employee_id = e.employee_id
  AND a.game_id     = g.game_id;
```

- `CROSS JOIN` is "every pair": 15 × 2 × 9 = **270** rows, almost all of them nonsense.
- Adding two conditions keeps only the pairs where the numbers agree. **9** rows: the nine rows of `assignments`.
- *This is what a join means.* Everything else is nicer writing for it.

### Step 2 — `INNER JOIN … ON`

```sql
-- file: 02_inner_join.sql
-- Day 16 / step 2: INNER JOIN says the same thing, and says it where it belongs
SELECT e.full_name, g.title, a.hours_per_week
FROM employees AS e
INNER JOIN assignments AS a ON a.employee_id = e.employee_id
INNER JOIN games       AS g ON g.game_id     = a.game_id
ORDER BY g.title, a.hours_per_week DESC, e.full_name;

-- when both columns have the same name, USING (...) is a short way to write ON
SELECT g.title, a.employee_id, a.hours_per_week
FROM assignments AS a
JOIN games AS g USING (game_id)
ORDER BY g.title, a.employee_id;
```

- The same nine pairs, written the way it is read: "employees, joined with assignments **on** the person's number, joined with games **on** the game's number". `INNER` is optional; `JOIN` alone means the same.
- Give every table a short **alias** (`e`, `a`, `g`) and write the alias in front of every column (`e.full_name`).
- `USING (game_id)` is a short form when both tables have a column with the same name. (There is also `NATURAL JOIN`, which guesses the columns for you. Avoid it: a new column added next year can silently change the meaning of the query.)

### Step 3 — more tables, then `WHERE`

```sql
-- file: 03_join_and_filter.sql
-- Day 16 / step 3: four tables, then WHERE and ORDER BY as on Day 15 (everyone on at least 30 hours a week)
SELECT e.full_name, d.department_name, g.title, a.hours_per_week
FROM employees   AS e
JOIN assignments AS a ON a.employee_id   = e.employee_id
JOIN games       AS g ON g.game_id       = a.game_id
JOIN departments AS d ON d.department_id = e.department_id
WHERE a.hours_per_week >= 30
ORDER BY a.hours_per_week DESC, e.full_name;
```

- A fourth table is just one more line: `departments`, through `employees.department_id`.
- `WHERE` and `ORDER BY` from Day 15 work on the joined rows. Three people work at least 30 hours a week.
- The order of the joins does not change the result of an inner join; write them in the order that is easiest to read.

> **Hana:** Now the poster is one query.
>
> **Priya:** But the poster has 7 different names. We are 15 people. Where are the other eight?

### Step 4 — who is missing?

```sql
-- file: 04_who_is_missing.sql
-- Day 16 / step 4: a row without a partner does not appear in an INNER JOIN
SELECT count(*) AS people FROM employees;

SELECT count(DISTINCT e.employee_id) AS people_with_a_game
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id;
```

- 15 people, but only **7** appear in the join. The other eight work on no game *yet*, so they have no row in `assignments`, so the inner join never sees them.
- An INNER JOIN **cannot answer "who has no partner?"**: those rows are exactly the ones it throws away. That question needs the *outer* joins of Day 17.

### Step 5 — pairs multiply

```sql
-- file: 05_pairs_multiply.sql
-- Day 16 / step 5: one row per matching PAIR (joining on a shared game multiplies the rows)
SELECT count(*) AS people_on_moonlit_harbor FROM assignments WHERE game_id = 1;

SELECT count(*) AS bugs_in_moonlit_harbor FROM bugs WHERE game_id = 1;

SELECT count(*) AS pairs
FROM assignments AS a
JOIN bugs AS b ON b.game_id = a.game_id
WHERE a.game_id = 1;
```

- 5 people work on Moonlit Harbor and 4 bugs belong to it. Joining `assignments` and `bugs` directly on `game_id` makes **5 × 4 = 20** rows: every person is paired with every bug.
- The rule: **a join returns one row per matching pair.** If a row matches 3 rows on the other side, it appears 3 times. That is not a bug in SQL; it is why you must check the row count after every join. On Day 18 we will see how it quietly doubles a sum.

---

## 🚫 Two joins that fail *(on purpose)*

A column name that both tables have:

```sql
SELECT employee_id, full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id;
```

- Which `employee_id`: the one in `e` or the one in `a`? PostgreSQL refuses to guess: *column reference is ambiguous*. Write `e.employee_id`.

A join condition that compares different kinds of values:

```sql
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON e.full_name = a.employee_id;
```

- A name (text) is never equal to a number. Join on the columns that **mean the same thing**: the primary key and the foreign key that points at it.

---

## 🔍 Something is missing — on purpose

We can list the people on a game, and we can see that eight people are *missing*. But the studio wants to list **all** people, **with** their game if they have one, and "nothing yet" if they do not. And the question "who is **my** manager?" needs a table to be joined with *itself*. That is **Day 17**: LEFT, RIGHT and FULL joins, and the self join.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. <code>employees</code> has 15 rows and <code>assignments</code> has 9. How many rows does an INNER JOIN of the two on <code>employee_id</code> return?</summary>

9: one row for every row of `assignments`, because each one has exactly one person. Employees without an assignment do not appear.
</details>

<details>
<summary>2. You forget the join condition (or write a <code>CROSS JOIN</code>) and the result has far too many rows. What happened?</summary>

SQL returned every possible pair of rows (the Cartesian product): rows in the first table times rows in the second.
</details>

<details>
<summary>3. Why can an INNER JOIN not tell you who works on no game?</summary>

Rows without a partner are exactly the rows an inner join leaves out. You need an outer join (Day 17).
</details>

<details>
<summary>4. 5 people and 4 bugs belong to the same game. Joining them on <code>game_id</code> gives 20 rows. Why?</summary>

A join returns one row per matching pair. Each of the 5 people matches each of the 4 bugs, so 5 × 4 = 20.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Hana:** I want the *Paper Kites* team on one sheet, with their department and hours. A table of its own, so I can print it.

Run all the steps first, then:

1. Create a table `kites_team` with the columns `person`, `department` and `hours`.
2. Fill it with everyone who works on **Paper Kites**: their name, the name of their department and their weekly hours.
3. Rename the columns with `AS`.

<details>
<summary>Hints</summary>

1. `CREATE TABLE kites_team AS SELECT … FROM …` again copies the result of a query into a new table.
2. You need four tables, as in step 3: `employees`, `assignments`, `games` and `departments`. Filter with `WHERE g.title = 'Paper Kites'`.
3. For example `e.full_name AS person`.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day16-inner-join/01_every_pair.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day16-inner-join/01_every_pair.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `05_…`. (Run Days 1 to 15 first.)
</details>

---

**Vocabulary:** join · `INNER JOIN` · `ON` · `USING` · alias · `CROSS JOIN` · Cartesian product · ambiguous column

**Next:** Day 17 — outer joins and the self join: the people with no game, and "who is my manager?"
