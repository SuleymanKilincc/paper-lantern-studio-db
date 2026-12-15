# Day 11 — Functional dependencies

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** a precise way to say "if I know X, I know Y", how to test it with a count, and why a key is just the strongest dependency of all.

**Code today:** four steps and one error on purpose.

---

## 🔁 Remember Days 6 and 10

- Day 6: the same fact written in many rows goes wrong. We called it an **anomaly** and fixed it by giving the fact its own table.
- Day 10: a fixed recipe turns a drawing into tables.
- Both times we *felt* which fact belonged where. Today we learn to **prove** it.

---

## 📖 The story

> **Ingrid:** I need one sheet: every person, their department, the floor, the game and the hours per week. The office rent is split by floor.
>
> **Marek:** One big sheet, coming up. Everything in one place, nothing to join.
>
> **Priya:** Emre moves from Programming to Game Design next month. How many rows do I have to change?
>
> **Marek:** All the rows with Emre.
>
> **Priya:** And if I miss one?
>
> **Emre:** Then the sheet says Emre works in two departments. We have seen this before. But "something feels wrong" is not an argument. I want a sentence we can test.
>
> **Hana:** Let me draw it. If I know the person, I know the department. So: an arrow from one to the other.
>
> **Emre:** That arrow has a name: a **functional dependency**.

---

## 🧠 The idea

**X → Y** (say "X determines Y") means: **whenever two rows have the same X, they must have the same Y.**

- If I know the **department**, I know the **floor**: `department_name → floor`.
- If I know the **floor**, I do *not* know the department. Two departments can share a floor. The arrow only goes one way.
- X is the **determinant**; Y **depends on** X. X and Y can each be several columns.

| Dependency | Holds? | Why |
|------------|:------:|-----|
| `employee_id → department_name` | ✅ | a person works in one department |
| `department_name → floor` | ✅ | a department sits on one floor |
| `floor → department_name` | ❌ | floor 1 has Programming *and* Game Design |
| `game_title → hours_per_week` | ❌ | everyone on a game has their own hours |

---

## 🛠️ Build it

### Step 1 — Marek's one big sheet

```sql
-- file: 01_create_timesheet.sql
-- Day 11 / step 1: Marek's "one big sheet", built from what the studio already knows
CREATE TABLE timesheet AS
SELECT e.employee_id,
       e.full_name       AS employee_name,
       d.department_name,
       d.floor,
       g.title           AS game_title,
       a.hours_per_week
FROM assignments AS a
JOIN employees   AS e ON e.employee_id   = a.employee_id
JOIN departments AS d ON d.department_id = e.department_id
JOIN games       AS g ON g.game_id       = a.game_id;

SELECT * FROM timesheet ORDER BY game_title, employee_id;
```

- `CREATE TABLE … AS SELECT` builds a new table from a query. Everything in it was already in the database; the sheet only repeats it.
- Look at the result: Emre's department is written on every row he appears in, and the floor is written on every row of the department.

### Step 2 — test a dependency with two counts

```sql
-- file: 02_test_the_dependencies.sql
-- Day 11 / step 2: does X determine Y? Count the X values, then the distinct (X, Y) pairs.
-- Equal numbers: every X appears with exactly one Y.

-- Two dependencies we expect to hold:
SELECT count(DISTINCT employee_id)                          AS people,
       count(DISTINCT (employee_id, department_name))       AS person_department_pairs,
       count(DISTINCT department_name)                      AS departments,
       count(DISTINCT (department_name, floor))             AS department_floor_pairs
FROM timesheet;

-- Two that do not (more pairs than values):
SELECT count(DISTINCT floor)                                AS floors,
       count(DISTINCT (floor, department_name))             AS floor_department_pairs,
       count(DISTINCT game_title)                           AS games,
       count(DISTINCT (game_title, hours_per_week))         AS game_hours_pairs
FROM timesheet;
```

- **The trick:** count the distinct X values, then the distinct (X, Y) pairs. If every X appears with only one Y, the two numbers are equal.
- First result: 7 people and 7 person-department pairs, 4 departments and 4 department-floor pairs. Both dependencies hold *in this data*.
- Second result: 2 floors but 4 floor-department pairs, and 2 games but 7 game-hours pairs. Both fail. One counterexample is enough to kill a dependency.

---

## ⚠️ Data can disprove, never prove

> **Priya:** `employee_name → employee_id` holds in these nine rows too. So is it a dependency?
>
> **Emre:** What happens when we hire a second Hana Kim?
>
> **Priya:** Ah. It stops holding. The nine rows did not know that.

The count can only say "no counterexample **so far**". Whether a dependency *must* always hold is a fact about the real world, a rule of the studio: a person has one department, a department has one floor, names are not unique. That is why we identify people by `employee_id`, not by name.

---

## 🔗 Following the arrows

![The timesheet columns with arrows for the dependencies between them](fd-arrows.svg)

Arrows chain. From `employee_id` you reach `department_name`, and from there `floor`. The set of everything you can reach from some columns is their **closure**. You compute it by following arrows until nothing new appears.

<div data-widget="fd-closure">

| Start with | Round 1 | Round 2 | Reaches |
|------------|---------|---------|---------|
| `employee_id` | `employee_name`, `department_name` | `floor` | 4 of 6 columns: not a key |
| `department_name` | `floor` | | 2 of 6 columns: not a key |
| `employee_id` + `game_title` | `employee_name`, `department_name`, `hours_per_week` | `floor` | all 6 columns: a key |

</div>

---

## 🔑 A key is the strongest dependency

A **key** is a set of columns whose closure is **every** column: knowing it, you know the whole row. A **candidate key** is a minimal one: remove any column and it stops working. (A bigger set that contains a key is a **superkey**.)

### Step 3 — find the key

```sql
-- file: 03_find_the_key.sql
-- Day 11 / step 3: a key is a set of columns that determines every other column
SELECT count(*)                                              AS rows_in_the_sheet,
       count(DISTINCT employee_id)                           AS by_person_alone,
       count(DISTINCT game_title)                            AS by_game_alone,
       count(DISTINCT (employee_id, game_title))             AS by_person_and_game
FROM timesheet;

ALTER TABLE timesheet ADD PRIMARY KEY (employee_id, game_title);
```

- `employee_id` alone gives 7 values for 9 rows, so it is not a key. `game_title` alone gives 2. Together they give 9 values for 9 rows: a person on a game is exactly one row.
- `ADD PRIMARY KEY` lets the database enforce that. This is the only dependency it knows how to guard for us.

### Step 4 — the lie the sheet accepts

```sql
-- file: 04_a_lie_the_sheet_accepts.sql
-- Day 11 / step 4: the sheet knows its key, but not its other dependencies (we undo everything at the end)
BEGIN;

-- Priya works in QA. Someone types her again for another game, wrongly, as an artist.
INSERT INTO timesheet VALUES (7, 'Priya Raman', 'Art', 2, 'Paper Kites', 5);

SELECT count(DISTINCT employee_id)                    AS people,
       count(DISTINCT (employee_id, department_name)) AS person_department_pairs
FROM timesheet;

ROLLBACK;
```

- The primary key is happy: (7, Paper Kites) is a new pair. But now Priya is in two departments, and the counts disagree: 7 people, 8 person-department pairs.
- The dependency `employee_id → department_name` is no one's key, so **nothing guards it**. That is the update anomaly of Day 6, now with a name.

## 🚫 What the database refuses *(fails on purpose)*

We can ask the database to guard a dependency by making its left side a key. Take the pairs of game and hours and try to make the game the key:

```sql
BEGIN;
CREATE TABLE game_hours AS SELECT DISTINCT game_title, hours_per_week FROM timesheet;
ALTER TABLE game_hours ADD PRIMARY KEY (game_title);
ROLLBACK;
```

- It refuses: `game_title` appears more than once. The database has just discovered, by itself, that `game_title → hours_per_week` does not hold.
- A primary key is a functional dependency the database checks for you.

---

## 🔍 Something is missing — on purpose

The sheet has three dependencies, but only one of them starts at the key. The other two, `employee_id → name, department` and `department_name → floor`, are the reason the sheet can lie. The fix is to give each dependency a table where its left side **is** the key.

But first, **Day 12**: before we split anything, a messy spreadsheet of play-testers arrives, with several values in one cell.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. In the data, two rows have the same department but different floors. What do you know about <code>department_name → floor</code>?</summary>

It does not hold: one counterexample is enough. A dependency says "always".
</details>

<details>
<summary>2. In the 9 rows, <code>employee_name → employee_id</code> holds. Is it a real dependency?</summary>

Not necessarily. Data can only disprove a dependency; a second person could have the same name. That is why people are keyed by `employee_id`.
</details>

<details>
<summary>3. The sheet has <code>employee_id → department_name</code> and <code>department_name → floor</code>. What else follows, with no extra rule?</summary>

`employee_id → floor`. Follow the arrows: person, department, floor. That chaining is the closure.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Hana:** If a dependency is real, the database should be able to guard it. Can we split the arrows out of the sheet?

Run all the steps first, then:

1. Create `floor_of_department` from the distinct pairs of `department_name` and `floor` in `timesheet`, and make `department_name` its primary key.
2. Create `department_of_employee` from the distinct pairs of `employee_id` and `department_name`, and make `employee_id` its primary key.
3. If a primary key is refused, a dependency did not hold. Which one would it be?

<details>
<summary>Hints</summary>

1. ```
   CREATE TABLE floor_of_department AS
   SELECT DISTINCT department_name, floor FROM timesheet;
   ALTER TABLE floor_of_department ADD PRIMARY KEY (department_name);
   ```
2. Same shape: `SELECT DISTINCT employee_id, department_name FROM timesheet`, then `ADD PRIMARY KEY (employee_id)`.
3. If `department_name` appeared with two floors, the first `ADD PRIMARY KEY` would fail with "could not create unique index".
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day11-functional-dependencies/01_create_timesheet.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day11-functional-dependencies/01_create_timesheet.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `04_…`. (Run Days 1 to 10 first.)
</details>

---

**Vocabulary:** functional dependency · determinant · closure · key · candidate key · superkey · counterexample

**Next:** Day 12 — first normal form: one value per cell.
