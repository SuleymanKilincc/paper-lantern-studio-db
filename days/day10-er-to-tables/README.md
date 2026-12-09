# Day 10 — From ER diagram to tables

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** a fixed **recipe** that turns an ER drawing into tables, and how to decide what happens to a row's pointers when the row is deleted.

**Code today:** five steps and two errors on purpose.

---

## 🔁 Remember Days 8 and 9

- A drawing has **entities**, **attributes**, **relationships** and **cardinality**.
- **1:N** is a foreign key on the "many" side. **1:1** adds `UNIQUE`. **M:N** needs a table in the middle.
- Last time we built tables one by one, by feel. Today we use a recipe instead.

---

## 📖 The story

> **Priya:** We track bugs in a chat channel. Yesterday three people fixed the same bug, and nobody fixed the one that crashes the game on exit.
>
> **Marek:** I'll add a `bugs` text column to `games`. Done.
>
> **Priya:** Marek.
>
> **Hana:** I'll draw what Priya just said. A bug is found in one game, reported by one person, and handed to one person to fix, or to nobody yet.
>
> **Emre:** Good. Today we do the whole trip, from drawing to tables, with a recipe. Then we don't have to be clever.

---

## 🧾 The recipe

![Three drawing patterns and the table shape each becomes](recipe.svg)

| # | In the drawing | In the tables |
|--:|----------------|---------------|
| 1 | An **entity** | A **table** |
| 2 | An **attribute** | A **column**, `NOT NULL` if the value must always be known |
| 3 | The **key** attribute | The **primary key** |
| 4 | A **1:N** relationship | A **foreign key** on the "many" side, named after the role; `NOT NULL` if every "many" row must have one |
| 5 | A **1:1** relationship | A foreign key **+ `UNIQUE`**, on the side where it is usually filled |
| 6 | An **M:N** relationship | A **junction table** with two foreign keys; both together are its primary key; facts about the pair become its columns |
| 7 | An attribute with **many values** (an employee's phone numbers) | A table of its own, 1:N back to the entity (Day 12 makes this precise) |
| 8 | Every foreign key | A decision: what happens when the row it points at is deleted? |

Rows 1 to 7 are mechanical. Row 8 is the only place where you still have to think, and it is the second half of today.

---

## ✏️ Priya's drawing

![Bug tracker in crow's foot notation](bugs-er.svg)

- **Two lines between the same two boxes.** An employee can *report* bugs and an employee can *fix* bugs: two different relationships, so two lines, each with its own name.
- Reading from the far end: a bug is reported by **exactly one** employee. A bug is assigned to **zero or one** employee: nobody has taken it yet.
- A bug is found in **exactly one** game. A game has **zero or many** bugs.

---

## 🛠️ Build it

### Step 1 — apply the recipe

```sql
-- file: 01_create_bugs.sql
-- Day 10 / step 1: the drawing becomes a table. Every pointer is named after its role.
CREATE TABLE bugs (
    bug_id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title        VARCHAR(120) NOT NULL,
    severity     VARCHAR(10) NOT NULL
        CONSTRAINT severity_known CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status       VARCHAR(10) NOT NULL DEFAULT 'open'
        CONSTRAINT status_known CHECK (status IN ('open', 'fixed', 'wont_fix')),
    reported_on  DATE NOT NULL DEFAULT CURRENT_DATE,
    game_id      INTEGER NOT NULL REFERENCES games (game_id),
    reported_by  INTEGER NOT NULL REFERENCES employees (employee_id),
    assigned_to  INTEGER REFERENCES employees (employee_id)
);
```

- Rows 1 to 3 of the recipe: the entity, its attributes, its key.
- Three foreign keys, one for each line in the drawing. `game_id` and `reported_by` are `NOT NULL`: "exactly one". `assigned_to` may be empty: "zero or one".
- **Two keys point at `employees`**, so the column names say the role (`reported_by`, `assigned_to`), not the table (`employee_id`).
- Day 7 returns: `CHECK` limits the allowed words, `DEFAULT` fills `status` and the date.

### Step 2 — Priya's first list

```sql
-- file: 02_report_bugs.sql
-- Day 10 / step 2: Priya's first bug list
INSERT INTO bugs (title, severity, game_id, reported_by, assigned_to) VALUES
    ('Ship sinks through the pier',        'high',     1, 7, 11),  -- Priya -> Mateus
    ('Save file corrupts on exit',         'critical', 1, 7,  1),  -- Priya -> Emre
    ('Typo in the credits',                'low',      1, 3, NULL),-- Hana  -> nobody yet
    ('Blurry texture on the harbor sign',  'medium',   1, 7, 12),  -- Priya -> Deniz
    ('Kite string clips through walls',    'medium',   2, 7,  4),  -- Priya -> Kenji
    ('Menu music loops twice',             'low',      2, 7,  6),  -- Priya -> Lucas
    ('Kite will not leave the ground',     'high',     2, 3,  1);  -- Hana  -> Emre

UPDATE bugs SET status = 'fixed' WHERE title = 'Typo in the credits';

SELECT bug_id, title, severity, status, game_id, reported_by, assigned_to
FROM bugs
ORDER BY bug_id;
```

- `status` and the date were left out: the defaults filled them. The typo was fixed straight away.
- Numbers again. Let's get the names back.

### Step 3 — one table, two roles

```sql
-- file: 03_read_the_roles.sql
-- Day 10 / step 3: one table, two roles, so employees is joined twice
SELECT b.title,
       b.severity,
       g.title        AS game,
       r.full_name    AS reported_by,
       a.full_name    AS assigned_to
FROM bugs AS b
JOIN games AS g ON g.game_id = b.game_id
JOIN employees AS r ON r.employee_id = b.reported_by
LEFT JOIN employees AS a ON a.employee_id = b.assigned_to
ORDER BY b.bug_id;
```

- The same table appears twice under two **aliases**: `r` is the reporter, `a` is the assignee. An alias is a nickname for one use of a table.
- The second one is a `LEFT JOIN`, because `assigned_to` may be empty. With a plain `JOIN` the typo bug would vanish from the list.

---

## 🗑️ Row 8: what happens on delete?

By default the database **refuses** to delete a row while other rows still point at it. That is safe, but sometimes the pointing rows should go with it, or simply let go. You choose, per foreign key:

| `ON DELETE` | What it does | Fits when |
|-------------|--------------|-----------|
| *(nothing)* / `NO ACTION` | Refuses the delete | The pointing rows matter on their own |
| `CASCADE` | Deletes the pointing rows too | They mean nothing without the row (an assignment without its game) |
| `SET NULL` | Keeps them and empties the pointer | The pointer is allowed to be empty ("may") |

<div data-widget="on-delete">

| Rule | Delete a game that has bugs | Fits when |
|------|-----------------------------|-----------|
| `NO ACTION` | Refused, nothing changes | The bugs matter on their own |
| `CASCADE` | The game and its bugs are gone | A bug means nothing without its game |
| `SET NULL` | The bugs stay, `game_id` becomes empty | Only if `game_id` is allowed to be empty |

</div>

Two questions pick the rule: **does the row mean anything without the one it points at?** and **may the pointer be empty?**

### Step 4 — choose the rules

```sql
-- file: 04_choose_delete_rules.sql
-- Day 10 / step 4: for each pointer, decide what happens when the row it points at is deleted
ALTER TABLE bugs
    DROP CONSTRAINT bugs_game_id_fkey,
    ADD CONSTRAINT bugs_game_id_fkey
        FOREIGN KEY (game_id) REFERENCES games (game_id) ON DELETE CASCADE,
    DROP CONSTRAINT bugs_assigned_to_fkey,
    ADD CONSTRAINT bugs_assigned_to_fkey
        FOREIGN KEY (assigned_to) REFERENCES employees (employee_id) ON DELETE SET NULL;

ALTER TABLE assignments
    DROP CONSTRAINT assignments_game_id_fkey,
    ADD CONSTRAINT assignments_game_id_fkey
        FOREIGN KEY (game_id) REFERENCES games (game_id) ON DELETE CASCADE;

SELECT conrelid::regclass::text AS child, pg_get_constraintdef(oid) AS rule
FROM pg_constraint
WHERE contype = 'f' AND conrelid IN ('bugs'::regclass, 'assignments'::regclass)
ORDER BY child, rule;
```

- A foreign key's rule cannot be edited, so the old one is dropped and the new one added, in one statement.
- **A cancelled game takes its bugs and team assignments with it** (`CASCADE`).
- **A developer who leaves keeps their bugs, which become unassigned** (`SET NULL`: `assigned_to` may be empty).
- `reported_by` keeps the default: nobody who has filed a bug can be deleted by accident.

### Step 5 — try them, then undo

```sql
-- file: 05_try_delete_rules.sql
-- Day 10 / step 5: try the rules inside a transaction (then we undo everything)
BEGIN;

SELECT 'before' AS moment, (SELECT count(*) FROM assignments) AS assignments, (SELECT count(*) FROM bugs) AS bugs;

-- A game is cancelled: its assignments and its bugs go with it (CASCADE).
DELETE FROM games WHERE title = 'Paper Kites';
SELECT 'game deleted' AS moment, (SELECT count(*) FROM assignments) AS assignments, (SELECT count(*) FROM bugs) AS bugs;

-- An artist leaves: the bug stays, but nobody owns it any more (SET NULL).
DELETE FROM employees WHERE full_name = 'Deniz Yilmaz';
SELECT title, assigned_to FROM bugs WHERE title = 'Blurry texture on the harbor sign';

ROLLBACK;
```

- Nine assignments and seven bugs become **five and four**: Paper Kites had four team members and three bugs.
- The blurry-texture bug is still there, with an empty `assigned_to`.
- `ROLLBACK` puts it all back, and the next day starts from a complete studio.

---

## 🚫 What the database still refuses *(both fail on purpose)*

Delete Priya, who has reported bugs (she leaves her team first, so only that rule is left to stop us):

```sql
BEGIN;
DELETE FROM assignments WHERE employee_id = 7;
DELETE FROM employees WHERE full_name = 'Priya Raman';
ROLLBACK;
```

File a bug with a severity nobody defined:

```sql
INSERT INTO bugs (title, severity, game_id, reported_by) VALUES ('Everything is on fire', 'urgent', 1, 7);
```

- The first is the default rule you left on `reported_by`. (Without the first `DELETE`, the database would stop you earlier, at Priya's team assignment from Day 9.) The second is the `CHECK` from step 1.

---

## ✅ A schema checklist

- Every table has a primary key.
- Every "must" in the drawing is `NOT NULL`; every "may" is not.
- Every relationship line became a foreign key, a `UNIQUE` foreign key, or a junction table.
- Every foreign key has an `ON DELETE` decision.
- Every foreign key column is named after its role.

---

## 🔍 Something is missing — on purpose

The recipe tells us *where* to put each fact. It does not tell us whether we put each fact in the **right** table. In Week 1, job titles lived in `employees` and caused three anomalies. **Day 11** gives that "something feels wrong" a precise test: *if I know X, do I also know Y?*

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. A bug is both "reported by" and "assigned to" an employee. How does that look in the <code>bugs</code> table?</summary>

Two foreign key columns to `employees`, each named after its role: `reported_by` and `assigned_to`.
</details>

<details>
<summary>2. <code>ON DELETE SET NULL</code> is chosen for a <code>NOT NULL</code> column. What happens when you delete the row it points at?</summary>

The delete fails: the rule wants to empty a column that must be filled. `SET NULL` belongs only on pointers that may be empty.
</details>

<details>
<summary>3. A game is cancelled. Which rule fits <code>assignments.game_id</code> best?</summary>

`CASCADE`. The column is half of the primary key, so it can never be empty, and an assignment with no game means nothing.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Priya:** Bugs need conversations. A bug can have many comments: who wrote it, when, and the text. If a bug is deleted, its comments should go too.

Run all the steps first, then:

1. Apply the recipe: which side holds the key? Which `ON DELETE`?
2. Create `bug_comments` with `comment_id` (identity primary key), `bug_id` (required, points at `bugs`), `written_by` (required, points at `employees`), `body` (required text) and `written_at` (required, defaults to now).
3. Add two comments to one bug.
4. Prove the delete rule: inside `BEGIN … ROLLBACK`, delete that bug and count the comments.

<details>
<summary>Hints</summary>

1. One bug, many comments: the key goes on the comment, and a comment means nothing without its bug: `CASCADE`.
2. ```
   CREATE TABLE bug_comments (
       comment_id  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
       bug_id      INTEGER NOT NULL REFERENCES bugs (bug_id) ON DELETE CASCADE,
       written_by  INTEGER NOT NULL REFERENCES employees (employee_id),
       body        VARCHAR(500) NOT NULL,
       written_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
   );
   ```
3. ```
   INSERT INTO bug_comments (bug_id, written_by, body) VALUES
       (1, 7, 'Happens on every launch.'),
       (1, 11, 'Cannot reproduce on my machine.');
   ```
4. ```
   BEGIN;
   DELETE FROM bugs WHERE bug_id = 1;
   SELECT count(*) FROM bug_comments;
   ROLLBACK;
   ```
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day10-er-to-tables/01_create_bugs.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day10-er-to-tables/01_create_bugs.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `05_…`. (Run Days 1 to 9 first.)
</details>

---

**Vocabulary:** recipe · role name · alias · `ON DELETE` · `NO ACTION` · `CASCADE` · `SET NULL`

**Next:** Day 11 — functional dependencies: "if I know X, I know Y".
