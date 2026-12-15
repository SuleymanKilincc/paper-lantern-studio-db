# Day 13 — Second and third normal form

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to cut a table along its functional dependencies (**second** and **third normal form**) and how to prove that nothing was lost.

**Code today:** five steps and two errors on purpose.

---

## 🔁 Remember Days 11 and 12

- Day 11: `X → Y` means rows that agree on X agree on Y. A key determines the whole row.
- Day 12: the tester sheet became clean rows in `playtests` and `tester_devices`.
- At the end of Day 12 we saw that `playtests` repeats a person's name and country in every game row. Today we fix that, on purpose and with a method.

---

## 📖 The story

> **Priya:** Aylin Demir is moving to Berlin. Her country changes from Turkey to Germany.
>
> **Emre:** How many rows in `playtests` mention her country?
>
> **Priya:** Two, one per game. And the currency, two more cells. If I miss one, Aylin is in Germany *and* in Turkey, paid in lira.
>
> **Ingrid:** And I am the one who pays. I want every fact in exactly one place.
>
> **Hana:** We have the arrows from Day 11. Draw them for this table and see which ones do not start at the key.
>
> **Emre:** That is the whole method. Today it gets two names.

---

## 🪜 The ladder

| Normal form | The rule | Break it and you get |
|-------------|----------|----------------------|
| 1NF (Day 12) | one value per cell, every row has a key | lists in cells |
| **2NF** | every column depends on **the whole key**, not just a part of it | a fact repeated for every row that shares the same half of the key |
| **3NF** | every column depends on **nothing but the key**, not on another non-key column | a fact repeated for every row that shares the same non-key value |

A way to remember it: *"the key, the whole key, and nothing but the key."*

---

## 🔎 Step 1 — find the arrows

```sql
-- file: 01_find_the_dependencies.sql
-- Day 13 / step 1: what depends on what in playtests? (the counting test from Day 11)
SELECT count(*)                                  AS rows_in_the_table,
       count(DISTINCT (email, game_title))       AS key_pairs,
       count(DISTINCT email)                     AS testers,
       count(DISTINCT (email, tester_name))      AS email_name_pairs,
       count(DISTINCT (email, country))          AS email_country_pairs,
       count(DISTINCT country)                   AS countries,
       count(DISTINCT (country, currency))       AS country_currency_pairs
FROM playtests;
```

- 9 rows and 9 distinct (email, game_title) pairs: the key works.
- 6 testers, and still 6 (email, name) pairs and 6 (email, country) pairs: `email → tester_name, country`.
- 5 countries and 5 (country, currency) pairs: `country → currency`.

So the picture is:

![playtests split into playtests and testers, then testers and countries](normal-forms.svg)

---

## ✂️ Second normal form: the whole key

`email → tester_name, country, currency` starts at **half** of the key `(email, game_title)`. That is a **partial dependency**. The facts about the *person* are repeated for each *game* the person plays.

(Only a table with a **composite** key can break 2NF. If the key is one column, "part of the key" does not exist.)

### Step 2 — move what depends on email

```sql
-- file: 02_second_normal_form.sql
-- Day 13 / step 2: everything that depends on email alone leaves for its own table (second normal form)
CREATE TABLE playtests_before AS SELECT * FROM playtests;   -- a safety copy, to prove nothing is lost

CREATE TABLE testers (
    email        VARCHAR(100) PRIMARY KEY,
    tester_name  VARCHAR(100) NOT NULL,
    country      VARCHAR(50)  NOT NULL,
    currency     CHAR(3)      NOT NULL
);

INSERT INTO testers (email, tester_name, country, currency)
SELECT DISTINCT email, tester_name, country, currency FROM playtests;

ALTER TABLE playtests      ADD FOREIGN KEY (email) REFERENCES testers (email);
ALTER TABLE tester_devices ADD FOREIGN KEY (email) REFERENCES testers (email);
ALTER TABLE playtests DROP COLUMN tester_name, DROP COLUMN country, DROP COLUMN currency;

SELECT * FROM testers ORDER BY email;
SELECT * FROM playtests ORDER BY email, game_title;
```

- The first line is a **safety copy** of the table. Before you cut, keep a way back; step 4 uses it.
- `testers` has one row per person. `SELECT DISTINCT` collapses the repeats; if two rows of the same email disagreed, the new primary key would refuse them, and the data would be telling you it never obeyed the dependency.
- Both `playtests` and `tester_devices` now point at `testers`. A device for an unknown tester is no longer possible.
- The three columns are dropped from `playtests`: it keeps only the key.

---

## ✂️ Third normal form: nothing but the key

In `testers`, the currency depends on `country`, and `country` depends on `email`. The currency reaches the key only **through** another column: a **transitive dependency**. Every Turkish tester repeats "TRY".

### Step 3 — move what depends on a non-key

```sql
-- file: 03_third_normal_form.sql
-- Day 13 / step 3: country decides currency, and country is not the key, so it gets its own table (third normal form)
CREATE TABLE countries (
    country   VARCHAR(50) PRIMARY KEY,
    currency  CHAR(3)     NOT NULL
);

INSERT INTO countries (country, currency)
SELECT DISTINCT country, currency FROM testers;

ALTER TABLE testers ADD FOREIGN KEY (country) REFERENCES countries (country);
ALTER TABLE testers DROP COLUMN currency;

SELECT * FROM countries ORDER BY country;
SELECT * FROM testers ORDER BY email;
```

- `countries` has one row per country, with its currency. `testers.country` now points at it.
- The rule of thumb: when a non-key column is the left side of an arrow, **it** should be a key somewhere else.

---

## ✅ Nothing was lost

### Step 4 — join back and count

```sql
-- file: 04_join_back_to_prove.sql
-- Day 13 / step 4: joining the three tables back must give exactly the rows we started with
SELECT count(*) AS rows_that_match
FROM playtests_before AS b
JOIN playtests AS p ON p.email = b.email AND p.game_title = b.game_title
JOIN testers   AS t ON t.email = p.email
JOIN countries AS c ON c.country = t.country
WHERE t.tester_name = b.tester_name
  AND t.country     = b.country
  AND c.currency    = b.currency;

DROP TABLE playtests_before;
```

- Three tables joined again must give back **exactly** the nine rows we started with. The count of matching rows is 9.
- Splitting a table so that the join restores it is called a **lossless decomposition**. Splitting along a functional dependency always is.
- Only now is the safety copy dropped.

### Step 5 — change it once

```sql
-- file: 05_change_it_once.sql
-- Day 13 / step 5: a fact lives in one place, so a change is one UPDATE (then we undo it)
BEGIN;

UPDATE testers SET country = 'Germany' WHERE email = 'aylin.demir@example.org';

SELECT p.email, p.game_title, t.country, c.currency
FROM playtests AS p
JOIN testers   AS t ON t.email   = p.email
JOIN countries AS c ON c.country = t.country
WHERE p.email = 'aylin.demir@example.org'
ORDER BY p.game_title;

ROLLBACK;
```

- One `UPDATE` on one row, and both of Aylin's games report Germany and EUR. Nothing can disagree because nothing is written twice. (The transaction is rolled back, so Aylin stays in Turkey.)

---

## 🚫 What the structure now refuses *(both fail on purpose)*

A tester from a country the studio has never heard of:

```sql
INSERT INTO testers (email, tester_name, country) VALUES ('new.tester@example.org', 'New Tester', 'Atlantis');
```

A second, contradicting currency for Turkey:

```sql
INSERT INTO countries (country, currency) VALUES ('Turkey', 'EUR');
```

- The first is stopped by the foreign key, the second by the primary key. Before today, both contradictions were quietly possible.

---

## 🔍 Something is missing — on purpose

Third normal form is where most designs can stop. But two doubts are left:

- A table can pass 3NF and still have an arrow whose left side is not a key, in unusual cases. The stricter rule is **BCNF**.
- Remember Day 12's warning: the games and the devices of a tester are independent lists. Keeping them in separate tables was a rule we followed by instinct. It has a name: **fourth normal form**.

**Day 14** covers both, as a bonus, and then the hiring wave: HR sends the hiring list as an old spreadsheet, and everything from Days 11 to 13 has to work under pressure.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. The key is <code>(email, game_title)</code> and <code>tester_name</code> depends on <code>email</code> alone. Which rule is broken?</summary>

Second normal form: a partial dependency. The fix is to move the column, with that part of the key, to its own table.
</details>

<details>
<summary>2. In <code>testers</code> (key <code>email</code>) the currency depends on country, and country on email. Which rule is broken?</summary>

Third normal form: a transitive dependency. The currency reaches the key only through country, so every tester from one country repeats it.
</details>

<details>
<summary>3. After splitting a table, what must joining the pieces back give?</summary>

Exactly the original rows. A good split is lossless: nothing is lost and nothing is invented. Step 4 counted the matches to prove it.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Ingrid:** The timesheet from Day 11 repeats names and floors too. Can you do the same to it?

Run all the steps first, then split `timesheet` (key `(employee_id, game_title)`):

1. Create `timesheet_departments (department_name, floor)` with `department_name` as primary key.
2. Create `timesheet_people (employee_id, employee_name, department_name)` with `employee_id` as primary key, pointing at `timesheet_departments`.
3. Create `timesheet_hours (employee_id, game_title, hours_per_week)` with `(employee_id, game_title)` as primary key, pointing at `timesheet_people`.
4. Look at the three tables. Do they remind you of something in the studio's database?

<details>
<summary>Hints</summary>

1. ```
   CREATE TABLE timesheet_departments AS
   SELECT DISTINCT department_name, floor FROM timesheet;
   ALTER TABLE timesheet_departments ADD PRIMARY KEY (department_name);
   ```
2. ```
   CREATE TABLE timesheet_people AS
   SELECT DISTINCT employee_id, employee_name, department_name FROM timesheet;
   ALTER TABLE timesheet_people
       ADD PRIMARY KEY (employee_id),
       ADD FOREIGN KEY (department_name) REFERENCES timesheet_departments (department_name);
   ```
3. ```
   CREATE TABLE timesheet_hours AS
   SELECT employee_id, game_title, hours_per_week FROM timesheet;
   ALTER TABLE timesheet_hours
       ADD PRIMARY KEY (employee_id, game_title),
       ADD FOREIGN KEY (employee_id) REFERENCES timesheet_people (employee_id);
   ```
4. They are `departments`, `employees` and `assignments`, nearly line for line. The studio's real tables, which we designed by feel in Week 1 and with a recipe on Day 10, were already in third normal form. Now you know *why*.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day13-second-and-third-normal-form/01_find_the_dependencies.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day13-second-and-third-normal-form/01_find_the_dependencies.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `05_…`. (Run Days 1 to 12 first.)
</details>

---

**Vocabulary:** second normal form (2NF) · partial dependency · third normal form (3NF) · transitive dependency · lossless decomposition

**Next:** Day 14 — BCNF, 4NF and UPSERT, and the second hiring wave.
