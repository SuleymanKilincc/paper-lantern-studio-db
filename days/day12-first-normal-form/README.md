# Day 12 — First normal form

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** the first rule of tidy tables, **one value per cell**, and how to clean a messy spreadsheet into rows with `unnest`, `trim` and `INSERT … SELECT`.

**Code today:** five steps and two errors on purpose.

---

## 🔁 Remember Day 11

- `X → Y` means: rows that agree on X must agree on Y.
- A **key** determines every column of its row.
- Today the problem comes first: before we can even talk about dependencies, the data has to be in a shape where a "row" and a "value" mean something.

---

## 📖 The story

The closed beta of *Moonlit Harbor* is near. Priya opened a sign-up form for play-testers.

> **Priya:** Forty people signed up in a day. The form tool exported a spreadsheet. Marek already says he will "just load it".
>
> **Marek:** One table, every column text. Two minutes.
>
> **Priya:** Look at the "games" column. *Moonlit Harbor, Paper Kites*. And devices: *phone, tablet*. Someone typed PC in capitals. Elif signed up twice.
>
> **Emre:** Load it, yes. As a sheet, untouched. Then we clean it in the database, with SQL, so the cleaning can be repeated and checked.
>
> **Hana:** Clean into what?
>
> **Emre:** Into first normal form. It is the first of the rules that keep a table honest.

---

## 🧱 What first normal form says

A table is in **first normal form (1NF)** when:

1. **Every cell holds one value** (an *atomic* value), not a list.
2. **There are no repeating columns**: `device1`, `device2`, `device3` is a list in disguise.
3. **Every row can be told apart**: there is a key.
4. The order of rows and columns carries no meaning.

| In the sheet | Problem | In first normal form |
|--------------|---------|----------------------|
| `games = 'Moonlit Harbor, Paper Kites'` | a list in one cell | one row per game |
| `device1 = 'phone'`, `device2 = 'tablet'` | repeating columns | one row per device |
| two rows for Elif | no way to tell they are one person | one row per person and game |

PostgreSQL can store lists in a column (arrays, JSON). That is allowed, and on Day 29 you will see when it is a good idea. But it gives up what 1NF gives you: simple questions with exact answers.

---

## 🛠️ Build it

### Step 1 — the sheet, as it arrived

```sql
-- file: 01_receive_the_sheet.sql
-- Day 12 / step 1: the play-testers' sign-up sheet, exactly as it arrived (everything is text)
CREATE TABLE tester_sheet (
    row_no       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tester_name  TEXT,
    email        TEXT,
    country      TEXT,
    currency     TEXT,
    games        TEXT,
    devices      TEXT
);

INSERT INTO tester_sheet (tester_name, email, country, currency, games, devices) VALUES
    ('Aylin Demir',     'aylin.demir@example.org',     'Turkey',  'TRY', 'Moonlit Harbor, Paper Kites', 'phone, tablet'),
    ('Noah Becker',     ' Noah.Becker@Example.org ',   'Germany', 'EUR', 'Moonlit Harbor',              'pc'),
    ('Sakura Ito',      'sakura.ito@example.org',      'Japan',   'JPY', 'Paper Kites',                 'switch,phone'),
    ('Diego Fernandez', 'diego.fernandez@example.org', 'Spain',   'EUR', 'Moonlit Harbor,Paper Kites',  'pc, phone'),
    ('Lars Olsen',      'lars.olsen@example.org',      'Norway',  'NOK', 'Paper Kites',                 'PC'),
    ('Elif Kaya',       'elif.kaya@example.org',       'Turkey',  'TRY', 'Moonlit Harbor',              'phone'),
    ('Elif Kaya',       'ELIF.KAYA@example.org ',      'Turkey',  'try', 'Paper Kites, Moonlit Harbor', 'phone, Tablet');

SELECT * FROM tester_sheet ORDER BY row_no;
```

- Everything is `TEXT`: a sheet does not know types. We keep it exactly as it came; this is the "raw" table.
- Look closely: `' Noah.Becker@Example.org '` has spaces and capitals, `ELIF.KAYA@…` is the same address as `elif.kaya@…`, one currency is `try`, and two columns hold comma lists, with and without spaces.

### Step 2 — split one cell

```sql
-- file: 02_split_one_cell.sql
-- Day 12 / step 2: split a cell into pieces. The brackets show what each piece really contains.
SELECT row_no,
       tester_name,
       '[' || piece || ']' AS piece_as_typed,
       '[' || trim(piece) || ']' AS piece_trimmed
FROM tester_sheet, unnest(string_to_array(games, ',')) AS piece
ORDER BY row_no, piece;
```

- `string_to_array(games, ',')` cuts the text at every comma and gives a list. `unnest(…)` turns a list into **one row per item**.
- `FROM tester_sheet, unnest(…) AS piece` means: for every sheet row, one result row per piece.
- The brackets show that `[ Paper Kites]` still has a space in front. `trim()` removes spaces at both ends.

---

## ⚠️ Two lists, two tables

Each tester has a list of games **and** a list of devices. It is tempting to make one table with a row per tester, game and device. Aylin plays two games on two devices, so she would get 2 × 2 = **4 rows**, as if each game were played on each device. We do not know that. The two lists are **independent**, so each gets its own table. (Day 14 will give this problem its name.)

### Step 3 — the games, cleaned on the way in

```sql
-- file: 03_clean_the_games.sql
-- Day 12 / step 3: one row per tester and game, cleaned on the way in
CREATE TABLE playtests (
    email       VARCHAR(100) NOT NULL,
    tester_name VARCHAR(100) NOT NULL,
    country     VARCHAR(50)  NOT NULL,
    currency    CHAR(3)      NOT NULL,
    game_title  VARCHAR(100) NOT NULL REFERENCES games (title),
    PRIMARY KEY (email, game_title)
);

INSERT INTO playtests (email, tester_name, country, currency, game_title)
SELECT DISTINCT lower(trim(s.email)),
       trim(s.tester_name),
       trim(s.country),
       upper(trim(s.currency)),
       trim(piece)
FROM tester_sheet AS s, unnest(string_to_array(s.games, ',')) AS piece;

SELECT * FROM playtests ORDER BY email, game_title;
```

- `INSERT INTO … SELECT …` inserts the rows a query returns: the way to move data from one table to another.
- `lower(trim(email))` makes every address look the same; `upper(trim(currency))` fixes `try`. `DISTINCT` then merges the two Elif signups into one row each.
- The primary key is `(email, game_title)`: a person plays a game once. `REFERENCES games (title)` works because `title` is `UNIQUE`: a foreign key may point at any unique column, not only at a primary key.
- 7 sheet rows became **9** rows: one per person and game.

### Step 4 — the devices, in their own table

```sql
-- file: 04_clean_the_devices.sql
-- Day 12 / step 4: the devices are a second, independent list, so they get their own table
CREATE TABLE tester_devices (
    email   VARCHAR(100) NOT NULL,
    device  VARCHAR(10)  NOT NULL
        CONSTRAINT device_known CHECK (device IN ('phone', 'tablet', 'pc', 'switch')),
    PRIMARY KEY (email, device)
);

INSERT INTO tester_devices (email, device)
SELECT DISTINCT lower(trim(s.email)),
       lower(trim(piece))
FROM tester_sheet AS s, unnest(string_to_array(s.devices, ',')) AS piece;

SELECT * FROM tester_devices ORDER BY email, device;
```

- The same recipe for the second list. `lower()` turns `PC` into `pc` and `Tablet` into `tablet`.
- `CHECK` keeps the list of known devices honest, as on Day 7.

### Step 5 — ask the question again

```sql
-- file: 05_ask_again.sql
-- Day 12 / step 5: questions that were hard on the sheet are now one exact line each

-- Who tests on a tablet? (no LIKE '%tablet%', no guessing)
SELECT email FROM tester_devices WHERE device = 'tablet' ORDER BY email;

-- How many tester and game pairs do we have, and how many separate testers?
SELECT count(*) AS tester_game_pairs, count(DISTINCT email) AS testers FROM playtests;
```

- "Who tests on a tablet?" is now one exact line. On the sheet it was `LIKE '%tablet%'`, which also matches `tablets`, `graphics tablet` and anything else containing the word.
- 9 tester and game pairs, 6 separate testers: Elif is one person.

---

## 🚫 What first normal form now refuses *(both fail on purpose)*

Try to sneak a list back into a cell:

```sql
INSERT INTO tester_devices (email, device) VALUES ('aylin.demir@example.org', 'phone,pc');
```

Add Aylin's first game a second time:

```sql
INSERT INTO playtests (email, tester_name, country, currency, game_title)
VALUES ('aylin.demir@example.org', 'Aylin Demir', 'Turkey', 'TRY', 'Moonlit Harbor');
```

- The first is refused by the `CHECK`: `phone,pc` is not a device. The second by the primary key: that row already exists.

---

## 🔍 Something is missing — on purpose

Look at `playtests` again: Aylin's name and country are written twice, once per game. "Turkey" and "TRY" appear for every Turkish tester, every time. That is exactly the pattern of Day 11:

- `email → tester_name, country`: a person has one name and one country, but the key is `(email, game_title)`.
- `country → currency`: it does not depend on the key at all.

Those arrows are the reason the table is not yet "normal". **Day 13** cuts along them: second and third normal form.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. Which cell breaks first normal form?</summary>

`devices = 'phone, tablet'`: two values in one cell. In first normal form every cell holds exactly one value.
</details>

<details>
<summary>2. Each tester has a list of games and an independent list of devices. How should they be stored?</summary>

In two tables, one list each. One table would invent a link between each game and each device and multiply the rows. Repeating columns such as `device1`, `device2` break 1NF too.
</details>

<details>
<summary>3. Why does the INSERT use <code>DISTINCT</code> after <code>lower(trim(email))</code>?</summary>

Elif signed up twice with the same email typed differently. Cleaning makes the rows equal, and `DISTINCT` keeps one. Without it the primary key would refuse the second row.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Priya:** The form got a new question, "Which languages do you speak?", and the answers are lists again.

First add the new column and the first three answers:

```sql
ALTER TABLE tester_sheet ADD COLUMN languages TEXT;
UPDATE tester_sheet SET languages = 'Turkish, English' WHERE row_no = 1;
UPDATE tester_sheet SET languages = 'German,English'   WHERE row_no = 2;
UPDATE tester_sheet SET languages = 'Japanese'         WHERE row_no = 3;
```

Then:

1. Create `tester_languages` with `email` and `language`, and a primary key on both.
2. Fill it from the sheet with `INSERT … SELECT`, cleaning the emails the same way as in the other tables.
3. Five rows should come out: Aylin 2, Noah 2, Sakura 1.

<details>
<summary>Hints</summary>

1. ```
   CREATE TABLE tester_languages (
       email    VARCHAR(100) NOT NULL,
       language VARCHAR(30)  NOT NULL,
       PRIMARY KEY (email, language)
   );
   ```
2. Same recipe as step 4:
   ```
   INSERT INTO tester_languages (email, language)
   SELECT DISTINCT lower(trim(s.email)), trim(piece)
   FROM tester_sheet AS s, unnest(string_to_array(s.languages, ',')) AS piece;
   ```
3. Rows with no languages give no pieces, so they simply add nothing.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day12-first-normal-form/01_receive_the_sheet.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day12-first-normal-form/01_receive_the_sheet.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `05_…`. (Run Days 1 to 11 first.)
</details>

---

**Vocabulary:** first normal form (1NF) · atomic value · repeating group · `unnest` · `string_to_array` · `trim` · `INSERT … SELECT`

**Next:** Day 13 — second and third normal form: cutting along the arrows.
