# Day 9 — One-to-one and many-to-many

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to store a **many-to-many** relationship with a table in the middle, and a **one-to-one** relationship with a `UNIQUE` foreign key.

**Code today:** six steps and three errors on purpose.

---

## 🔁 Remember Day 8

- Ask two questions to find the cardinality: **1:1**, **1:N** or **M:N**.
- **1:N** you can already build: a foreign key on the "many" side.
- Employee – Game came out as **yes / yes**. One foreign key cannot hold that.

---

## 📖 The story

> **Marek:** Meet our two games: **Moonlit Harbor** and **Paper Kites**!
>
> **Ingrid:** Lovely. I need to know who works on which, and for how many hours a week.
>
> **Marek:** Easy. Two new columns on `employees`: `game1` and `game2`.
>
> **Priya:** And when there is a third game?
>
> **Marek:** …`game3`.
>
> **Emre:** Let's try it inside a transaction, so we can throw it away.

---

## 🧱 Why one column cannot hold "many"

### Step 1 — Marek's idea

```sql
-- file: 01_one_column_per_game.sql
-- Day 9 / step 1: Marek's idea, one column per game (then we undo it)
BEGIN;
ALTER TABLE employees ADD COLUMN game1 VARCHAR(50), ADD COLUMN game2 VARCHAR(50);

UPDATE employees SET game1 = 'Moonlit Harbor', game2 = 'Paper Kites' WHERE full_name = 'Hana Kim';
UPDATE employees SET game1 = 'Paper Kites' WHERE full_name = 'Kenji Watanabe';

-- Who works on Paper Kites? Every game column has to be searched.
SELECT full_name, game1, game2
FROM employees
WHERE game1 = 'Paper Kites' OR game2 = 'Paper Kites'
ORDER BY employee_id;

ROLLBACK;
```

It "works", and look what it costs:

- A third game means **changing the table**, and then every query that lists the game columns.
- Hana has Paper Kites in `game2`, Kenji in `game1`: the same fact in two different places.
- The titles are plain text again (hello, "Programer").
- Where would **hours per week** go? `hours1`, `hours2`, …

---

## 🧱 The table in the middle

The trick: stop storing the relationship *inside* either side. Give it a table of its own, with **one row for each pair**: *this person works on this game*. It is called a **junction table** (also: bridge or linking table).

Think of a cinema ticket. A person sees many films and a film is seen by many people. Nobody writes the films on the person or the people on the film: each **ticket** records one pair, and carries facts about that pair, such as the seat.

![Employee works on Game, many to many, as a drawing and as three tables](junction.svg)

<div data-widget="junction">

| game_id | employee_id | meaning |
|--------:|------------:|---------|
| 1 | 1 | Emre works on Moonlit Harbor |
| 1 | 3 | Hana works on Moonlit Harbor |
| 2 | 3 | Hana works on Paper Kites |
| 2 | 4 | Kenji works on Paper Kites |

Hana appears twice and so does each game. A **pair** never appears twice.

</div>

---

## 🛠️ Build it

### Step 2 — the games

```sql
-- file: 02_create_games.sql
-- Day 9 / step 2: a game is a thing of its own, so it gets its own table
CREATE TABLE games (
    game_id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title            VARCHAR(100) NOT NULL UNIQUE,
    planned_release  DATE
);

INSERT INTO games (title, planned_release) VALUES
    ('Moonlit Harbor', '2027-09-01'),
    ('Paper Kites', NULL);

SELECT * FROM games ORDER BY game_id;
```

- `planned_release` may be NULL: nobody has dared to pick a date for Paper Kites.

### Step 3 — the junction table

```sql
-- file: 03_create_assignments.sql
-- Day 9 / step 3: the table in the middle, one row for each "this person works on this game"
CREATE TABLE assignments (
    game_id         INTEGER NOT NULL REFERENCES games (game_id),
    employee_id     INTEGER NOT NULL REFERENCES employees (employee_id),
    hours_per_week  INTEGER NOT NULL
        CONSTRAINT hours_realistic CHECK (hours_per_week BETWEEN 1 AND 40),
    PRIMARY KEY (game_id, employee_id)
);
```

- **Two foreign keys**: each row points at one game and at one person.
- `PRIMARY KEY (game_id, employee_id)` is a **composite key**: neither column is unique on its own, the **pair** is.
- `hours_per_week` is a **relationship attribute**: not a fact about Hana, not a fact about the game, but about Hana *on* that game.

### Step 4 — who works on what

```sql
-- file: 04_fill_assignments.sql
-- Day 9 / step 4: who works on what
INSERT INTO assignments (game_id, employee_id, hours_per_week) VALUES
    (1,  1, 20),   -- Moonlit Harbor: Emre
    (1,  2, 15),   --                 Marek
    (1,  3, 10),   --                 Hana
    (1,  7, 15),   --                 Priya
    (1, 11, 30),   --                 Mateus
    (2,  2, 20),   -- Paper Kites:    Marek
    (2,  3, 20),   --                 Hana
    (2,  4, 35),   --                 Kenji
    (2,  5, 30);   --                 Sofia

SELECT * FROM assignments ORDER BY game_id, employee_id;
```

- The table is only numbers. That is the point: names and titles are written **once**, in their own tables.

### Step 5 — read it from both sides

```sql
-- file: 05_read_both_ways.sql
-- Day 9 / step 5: read the relationship from both sides
-- Who works on Moonlit Harbor?
SELECT e.full_name, a.hours_per_week
FROM assignments AS a
JOIN employees AS e ON e.employee_id = a.employee_id
JOIN games AS g ON g.game_id = a.game_id
WHERE g.title = 'Moonlit Harbor'
ORDER BY a.hours_per_week DESC, e.full_name;

-- Which games does Hana work on?
SELECT g.title, a.hours_per_week
FROM assignments AS a
JOIN games AS g ON g.game_id = a.game_id
JOIN employees AS e ON e.employee_id = a.employee_id
WHERE e.full_name = 'Hana Kim'
ORDER BY g.title;
```

- Start in the middle and **join outwards**, once to each side. The same table answers both questions.

---

## 🅿️ One-to-one

> **Ingrid:** The landlord gave us three parking spaces. One person per space and one space per person. I am not mediating that again.

A foreign key alone allows many rows to point at the same person. Add **`UNIQUE`** and each person can be pointed at **at most once**: one-to-one.

### Step 6 — the parking spaces

```sql
-- file: 06_parking_spaces.sql
-- Day 9 / step 6: one-to-one, a foreign key that is also UNIQUE
CREATE TABLE parking_spaces (
    space_code   VARCHAR(5) PRIMARY KEY,
    employee_id  INTEGER UNIQUE REFERENCES employees (employee_id)
);

INSERT INTO parking_spaces (space_code, employee_id) VALUES
    ('P1', 1),      -- Emre
    ('P2', 3),      -- Hana
    ('P3', NULL);   -- free

SELECT p.space_code, e.full_name
FROM parking_spaces AS p
LEFT JOIN employees AS e ON e.employee_id = p.employee_id
ORDER BY p.space_code;
```

- **Which side gets the key?** The one where it is usually filled. Three spaces, eleven people: a `parking_space` column on `employees` would be empty almost everywhere.
- Several free spaces are fine: `UNIQUE` does not count NULLs as equal (Day 2: "unknown" equals nothing).
- Look at the diagram in the database panel: it writes **1** on both ends of this line.

---

## 🚫 What the database refuses *(all three fail on purpose)*

Put Hana on Moonlit Harbor a second time:

```sql
INSERT INTO assignments (game_id, employee_id, hours_per_week) VALUES (1, 3, 5);
```

Assign Hana to a game that does not exist:

```sql
INSERT INTO assignments (game_id, employee_id, hours_per_week) VALUES (9, 3, 5);
```

Give Hana a second parking space:

```sql
UPDATE parking_spaces SET employee_id = 3 WHERE space_code = 'P3';
```

- In order: the composite **primary key**, the **foreign key**, and **`UNIQUE`**. Each rule you drew is now enforced.

---

## 🧭 The three shapes

| Cardinality | How you build it | In the studio |
|-------------|------------------|---------------|
| **1:N** | foreign key on the "many" side | `employees.department_id` |
| **1:1** | foreign key **+ UNIQUE** | `parking_spaces.employee_id` |
| **M:N** | **junction table** with two foreign keys | `assignments` |

---

## 🔍 Something is missing — on purpose

We built today's tables one at a time, by feel. And what should happen to the assignments if a game is cancelled? **Day 10** turns a whole drawing into tables with a recipe, including that question.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. "Hana spends 20 hours a week on Paper Kites." Where does the 20 belong?</summary>

On `assignments`. It is a fact about the pair, not about Hana and not about the game.
</details>

<details>
<summary>2. What makes <code>parking_spaces.employee_id</code> one-to-one instead of one-to-many?</summary>

`UNIQUE`. Without it, many spaces could point at the same person.
</details>

<details>
<summary>3. Why is the primary key of <code>assignments</code> two columns?</summary>

The thing that must not repeat is the pair. The same person may be on several games, and a game has several people.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Priya:** I need to know which platforms each game ships on. One game, several platforms. One platform, several games.

Run all the steps first, then:

1. Create `platforms` (`platform_id`, `platform_name`) and the junction table `game_platforms` (`game_id`, `platform_id`). Choose the primary key yourself.
2. Add a few platforms. Put Moonlit Harbor on **two** of them and Paper Kites on at least one.
3. Marek stops cycling: give him parking space **P3**.
4. Think: could `game_platforms` have a column `release_date`? What would it mean?

<details>
<summary>Hints</summary>

1. ```
   CREATE TABLE platforms (
       platform_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
       platform_name  VARCHAR(30) NOT NULL UNIQUE
   );

   CREATE TABLE game_platforms (
       game_id      INTEGER NOT NULL REFERENCES games (game_id),
       platform_id  INTEGER NOT NULL REFERENCES platforms (platform_id),
       PRIMARY KEY (game_id, platform_id)
   );
   ```
2. ```
   INSERT INTO platforms (platform_name) VALUES ('PC'), ('Console'), ('Mobile');
   INSERT INTO game_platforms (game_id, platform_id) VALUES (1, 1), (1, 2), (2, 3);
   ```
3. `UPDATE parking_spaces SET employee_id = 2 WHERE space_code = 'P3';`
4. Yes: the day **that game** comes out **on that platform**. Another relationship attribute.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day09-one-to-one-many-to-many/01_one_column_per_game.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day09-one-to-one-many-to-many/01_one_column_per_game.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `06_…`. (Run Days 1 to 8 first.)
</details>

---

**Vocabulary:** many-to-many · junction table · composite primary key · relationship attribute · one-to-one

**Next:** Day 10 — from the ER diagram to tables.
