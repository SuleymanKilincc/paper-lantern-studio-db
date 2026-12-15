# Day 14 — 🔥 Hiring wave 2: UPSERT, BCNF and 4NF

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to merge a messy list into live tables with `INSERT … ON CONFLICT` (an **upsert**), how to notice who silently went missing, and, as a bonus, the two last normal forms: **BCNF** and **4NF**.

**Code today:** seven steps (the last three are the bonus) and one error on purpose.

---

## 🔁 Remember Days 7, 12 and 13

- Day 7: `UNIQUE` and `NOT NULL` keep wrong data out. `employees.work_email` is `UNIQUE`.
- Day 12: clean a sheet with `trim`, `lower`, `INSERT … SELECT`.
- Day 13: one fact, one place; join the pieces back to prove nothing is lost.
- Today they all work together, under pressure.

---

## 📖 The story

Monday morning. Ingrid puts a file on Emre's desk.

> **Ingrid:** HR's hiring list for January. Seven people. It is the same spreadsheet they have used for ten years, so please do not expect miracles.
>
> **Marek:** Easy. Copy, paste, done by lunch.
>
> **Priya:** Look at row 2. A space before the name. The department is "qa" in lower case. The dates are day/month/year, and in the database they are real dates. And Kenji and Mateus are already employees.
>
> **Marek:** So I paste everyone and delete the two who are already there?
>
> **Emre:** And if Kenji's row has a new department? We would lose the change. What we need is one command that says: add the new people, update the ones we already know.
>
> **Hana:** Does SQL have a word for that?
>
> **Emre:** It does. People call it an upsert.

---

## 🛠️ The plan

1. Load the sheet as it came (raw, all text).
2. Make sure the *things the people point at* exist: new job titles first.
3. Merge the people: insert the new ones, update the known ones.
4. **Check** that everyone arrived.

### Step 1 — HR's sheet, as it arrived

```sql
-- file: 01_hr_sheet.sql
-- Day 14 / step 1: HR's hiring list, exactly as it arrived (dates are day/month/year text)
CREATE TABLE hr_sheet (
    row_no      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name   TEXT,
    job_title   TEXT,
    department  TEXT,
    start_date  TEXT,
    work_email  TEXT
);

INSERT INTO hr_sheet (full_name, job_title, department, start_date, work_email) VALUES
    ('Tomas Novak',     'QA Tester',     'QA',          '11/01/2027', 'tomas.novak@paperlantern.example'),
    (' Chloe Martin ',  'QA Tester',     'qa',          '11/01/2027', ' Chloe.Martin@PaperLantern.example'),
    ('Yuki Tanaka',     'QA Tester',     'QA',          '18/01/2027', 'yuki.tanaka@paperlantern.example'),
    ('Mina Park',       'Programmer',    'Programming', '18/01/2027', 'mina.park@paperlantern.example'),
    ('Kenji Watanabe',  'Programmer',    'Game Design', '01/10/2026', 'kenji@paperlantern.example'),
    ('Mateus Silva',    'Programmer',    'Programming', '01/12/2026', 'mateus@paperlantern.example'),
    ('Zoe Laurent',     'Producer',      'Legal',       '25/01/2027', 'zoe.laurent@paperlantern.example');

SELECT * FROM hr_sheet ORDER BY row_no;
```

- Spot the traps: stray spaces and capitals (`' Chloe Martin '`, `'qa'`), dates as `DD/MM/YYYY` text, Kenji and Mateus already in the database, and **Zoe**, whose department `Legal` does not exist.

### Step 2 — new jobs only

```sql
-- file: 02_new_jobs.sql
-- Day 14 / step 2: add the job titles we do not know yet; skip the ones we do
INSERT INTO jobs (job_title)
SELECT DISTINCT trim(job_title) FROM hr_sheet
ON CONFLICT (job_title) DO NOTHING;

SELECT * FROM jobs ORDER BY job_title;
```

- `ON CONFLICT (job_title) DO NOTHING` means: if this title already exists (it is `UNIQUE`), skip that row and carry on. Only **QA Tester** is new.
- A plain `INSERT` of the same list would stop with an error at the first duplicate. `DO NOTHING` makes the command safe to run twice.

### Step 3 — the upsert

```sql
-- file: 03_upsert_employees.sql
-- Day 14 / step 3: new people are inserted, people we already have are updated (an "upsert")
INSERT INTO employees (full_name, hired_on, department_id, job_id, work_email)
SELECT trim(h.full_name),
       to_date(trim(h.start_date), 'DD/MM/YYYY'),
       d.department_id,
       j.job_id,
       lower(trim(h.work_email))
FROM hr_sheet AS h
JOIN departments AS d ON lower(d.department_name) = lower(trim(h.department))
JOIN jobs        AS j ON j.job_title = trim(h.job_title)
ON CONFLICT (work_email) DO UPDATE
    SET department_id = EXCLUDED.department_id,
        job_id        = EXCLUDED.job_id
RETURNING full_name, department_id, job_id;
```

- `to_date(text, 'DD/MM/YYYY')` turns HR's text into a real date. `trim`, `lower` clean the rest.
- `ON CONFLICT (work_email) DO UPDATE SET …` means: if a person with this email already exists (`work_email` is `UNIQUE`), **update** that row instead of failing. `EXCLUDED` is the row we *tried* to insert, so `EXCLUDED.department_id` is the new department.
- `hired_on` is not in the `SET` list, so Kenji keeps his original hire date. Choosing what to overwrite is the whole point.
- `RETURNING` prints the rows that were inserted *or* updated. (A conflict still uses up an identity number, so gaps in the ids are normal.)
- The command returned **6** rows. The list had **7**.

### Step 4 — did everyone arrive?

```sql
-- file: 04_check_the_wave.sql
-- Day 14 / step 4: did everyone on the list arrive?
SELECT count(*)           AS on_the_list,
       count(e.employee_id) AS in_the_database
FROM hr_sheet AS h
LEFT JOIN employees AS e ON e.work_email = lower(trim(h.work_email));

-- Who is missing, and why?
SELECT h.full_name, h.department, h.job_title
FROM hr_sheet AS h
LEFT JOIN employees AS e ON e.work_email = lower(trim(h.work_email))
WHERE e.employee_id IS NULL;

-- The people of the wave, now with real names for department and job
SELECT e.full_name, d.department_name, j.job_title, e.hired_on
FROM hr_sheet AS h
JOIN employees   AS e ON e.work_email    = lower(trim(h.work_email))
JOIN departments AS d ON d.department_id = e.department_id
JOIN jobs        AS j ON j.job_id        = e.job_id
ORDER BY e.hired_on, e.full_name;
```

- `count(*)` counts the list; `count(e.employee_id)` counts only those that found a match, because `count(column)` skips empty values.
- **Zoe is missing.** The `JOIN` to `departments` found no `Legal`, and an inner join silently drops rows without a match. No error, no warning; one person simply does not exist.
- `LEFT JOIN … WHERE e.employee_id IS NULL` is the way to ask "who did not match?".
- Kenji now sits in Game Design, with his old hire date. Mateus's row was "updated" to the same values: harmless.

> **Priya:** Seven on the list, six in the database, and no error. That is the kind of bug that is found three months later.
>
> **Emre:** That is why the last step of every import is a count.

---

## 🚫 What an upsert still refuses *(fails on purpose)*

Two rows with the same email in the same command:

```sql
INSERT INTO employees (full_name, hired_on, department_id, job_id, work_email)
VALUES ('Anna Berg', CURRENT_DATE, 1, 1, 'same@paperlantern.example'),
       ('Ben Berg',  CURRENT_DATE, 1, 1, 'same@paperlantern.example')
ON CONFLICT (work_email) DO UPDATE SET full_name = EXCLUDED.full_name;
```

- The second row would have to update the row the first one just created, in the same command. PostgreSQL refuses: the list must contain each person once. Clean duplicates (with `DISTINCT`) before you upsert.

---

## 🎓 Bonus: the last two normal forms

*(Optional. The crisis above needs nothing from here.)*

Hana, waiting for the import: *"How does QA decide who reviews whom?"* In the studio, every reviewer sticks to **one game**, and each game has two reviewers.

### Step 5 — a rule 3NF forgives

```sql
-- file: 05_bcnf_violation.sql
-- Day 14 / step 5 (bonus): who reviews which tester's session? Every reviewer sticks to one game.
CREATE TABLE review_slots (
    tester_email  VARCHAR(100) NOT NULL REFERENCES testers (email),
    game_title    VARCHAR(100) NOT NULL REFERENCES games (title),
    reviewer      VARCHAR(100) NOT NULL,
    PRIMARY KEY (tester_email, game_title)
);

INSERT INTO review_slots (tester_email, game_title, reviewer) VALUES
    ('aylin.demir@example.org',     'Moonlit Harbor', 'Priya Raman'),
    ('aylin.demir@example.org',     'Paper Kites',    'Tomas Novak'),
    ('diego.fernandez@example.org', 'Moonlit Harbor', 'Priya Raman'),
    ('diego.fernandez@example.org', 'Paper Kites',    'Tomas Novak'),
    ('elif.kaya@example.org',       'Moonlit Harbor', 'Yuki Tanaka'),
    ('elif.kaya@example.org',       'Paper Kites',    'Chloe Martin'),
    ('lars.olsen@example.org',      'Paper Kites',    'Tomas Novak'),
    ('noah.becker@example.org',     'Moonlit Harbor', 'Yuki Tanaka'),
    ('sakura.ito@example.org',      'Paper Kites',    'Chloe Martin');

SELECT count(*)                                   AS rows_in_the_table,
       count(DISTINCT reviewer)                   AS reviewers,
       count(DISTINCT (reviewer, game_title))     AS reviewer_game_pairs,
       count(DISTINCT game_title)                 AS games,
       count(DISTINCT (game_title, reviewer))     AS game_reviewer_pairs,
       count(DISTINCT (tester_email, reviewer))   AS tester_reviewer_pairs
FROM review_slots;
```

- The key is `(tester_email, game_title)`. Counting tells us:
  - `reviewer → game_title` holds: 4 reviewers, 4 (reviewer, game) pairs.
  - `game_title → reviewer` does not: 2 games, 4 pairs.
  - `(tester_email, reviewer)` is *also* a key: 9 pairs for 9 rows.
- `game_title` is part of a candidate key, so **3NF** has no complaint. But `reviewer` determines `game_title` and `reviewer` is **not** a key. **Boyce-Codd normal form (BCNF)** says: *the left side of every arrow must be a key.* This table breaks it, and it shows: when Priya moves to the other game, every one of her rows must change.

### Step 6 — split by the arrow

```sql
-- file: 06_bcnf_split.sql
-- Day 14 / step 6 (bonus): the arrow reviewer -> game gets its own table
CREATE TABLE reviewer_games (
    reviewer    VARCHAR(100) PRIMARY KEY,
    game_title  VARCHAR(100) NOT NULL REFERENCES games (title)
);

INSERT INTO reviewer_games (reviewer, game_title)
SELECT DISTINCT reviewer, game_title FROM review_slots;

CREATE TABLE reviews (
    tester_email  VARCHAR(100) NOT NULL REFERENCES testers (email),
    reviewer      VARCHAR(100) NOT NULL REFERENCES reviewer_games (reviewer),
    PRIMARY KEY (tester_email, reviewer)
);

INSERT INTO reviews (tester_email, reviewer)
SELECT tester_email, reviewer FROM review_slots;

-- join back: do we get the nine rows we started with?
SELECT count(*) AS rows_that_match
FROM review_slots AS s
JOIN reviews        AS r ON r.tester_email = s.tester_email AND r.reviewer = s.reviewer
JOIN reviewer_games AS g ON g.reviewer = r.reviewer
WHERE g.game_title = s.game_title;

DROP TABLE review_slots;
```

- `reviewer_games` says which game each reviewer works on, once. `reviews` says who reviews whom. The join-back count is 9 again: lossless.
- The honest cost: the old rule "one reviewer per tester and game" can no longer be guarded by a key. BCNF sometimes trades a rule away; 3NF never does. For this reason many real designs stop at 3NF.

### Step 7 — fourth normal form

```sql
-- file: 07_fourth_normal_form.sql
-- Day 14 / step 7 (bonus): what one table for games AND devices would look like
SELECT p.email, p.game_title, d.device
FROM playtests AS p
JOIN tester_devices AS d ON d.email = p.email
ORDER BY p.email, p.game_title, d.device;
```

- This is what one table for games **and** devices would hold: 16 rows, a row for every combination. Aylin buys a new device? One new row **per game she plays**.
- A tester's games and a tester's devices do not depend on each other. Both hang on the tester alone; this is a **multivalued dependency**. **Fourth normal form (4NF)** says: keep independent lists in separate tables. On Day 12 we did exactly that, by instinct.

---

## 🔍 Something is missing — on purpose

The design is finished: tables with keys, with rules, with the dependencies in the right place. But so far we have only *put data in*. **Week 3** is about *asking questions*: **Day 15** starts with filtering, sorting and the tricks of `NULL`, beginning with Marek's request: "label everyone junior or senior".

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. In <code>ON CONFLICT (work_email) DO UPDATE SET job_id = EXCLUDED.job_id</code>, what is <code>EXCLUDED</code>?</summary>

The row you tried to insert. The table name gives the old values; `EXCLUDED` gives the new ones. A column that is not in the `SET` list keeps its old value.
</details>

<details>
<summary>2. Zoe's department, Legal, did not exist, and the INSERT used JOINs. What happened to her row?</summary>

It was silently dropped: no error, one fewer row. A plain join keeps only rows with a match, so always compare counts after an import.
</details>

<details>
<summary>3. <code>reviewer → game_title</code> holds, but <code>reviewer</code> is not a key. What is true?</summary>

BCNF is violated, and 3NF still passes because `game_title` is part of a candidate key. BCNF is the stricter rule.
</details>

<details>
<summary>4. A tester's games and devices are independent lists. What does one table holding both cost?</summary>

A new device needs one new row for every game the tester plays. Independent lists multiply in one table; fourth normal form separates them.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Ingrid:** HR called. Zoe's department is a new one: Legal, on the first floor, with a budget of 50 000. Can the import be finished without anyone being added twice?

Run all the steps first, then:

1. Add the department `Legal` to `departments`: floor 1, budget 50000.
2. Run the upsert of step 3 **again**, unchanged.
3. Zoe should appear, and nobody else should be duplicated: 16 employees in total.

<details>
<summary>Hints</summary>

1. ```
   INSERT INTO departments (department_name, floor, budget) VALUES ('Legal', 1, 50000);
   ```
2. Copy the statement from step 3. Because of `ON CONFLICT`, it is safe to run twice: the six known people are updated with the same values, and Zoe's row now finds its department.
3. Run step 4 again: 7 on the list, 7 in the database.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day14-upsert-and-bcnf/01_hr_sheet.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day14-upsert-and-bcnf/01_hr_sheet.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `07_…`. (Run Days 1 to 13 first.)
</details>

---

**Vocabulary:** upsert · `ON CONFLICT` · `DO NOTHING` · `DO UPDATE` · `EXCLUDED` · `RETURNING` · BCNF · multivalued dependency · 4NF

**Next:** Day 15 — Week 3 begins: filtering, sorting and the NULL traps.
