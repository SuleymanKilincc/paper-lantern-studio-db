# Day 25 — Indexes: finding one player among many

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** what an **index** is, how a **B-tree** finds a value without reading every row, **composite**, **covering** and **partial** indexes, and what each index costs.

**Code today:** eight steps and two errors on purpose.

---

## 🔁 Remember Days 4, 5 and 23

- Day 4: a primary key is unique. The database enforces that with an index.
- Day 5: a foreign key links two tables. It does **not** create an index by itself.
- Day 23: an `UPDATE` writes a new row version, and `VACUUM` cleans up the old ones.

---

## 📖 The story

September. Moonlit Harbor is out, and the free demo of Paper Kites with it. Every session a player plays becomes a row.

> **Burak:** Hello, I am Burak. I look after the servers, so the night shift is mine. We have a hundred thousand sessions already. Real launches have millions.
>
> **Zeynep:** Support asks "what did player 4242 do?" all day. It takes a while.
>
> **Marek:** Buy a bigger server!
>
> **Burak:** First let us see what the database is doing. It is reading every row to find five.

---

## 🧠 An index is a sorted shortcut

![A B-tree follows one branch at each level](b-tree.svg)

Without an index, the database reads the whole table: a **sequential scan**. An index is a separate, **sorted** structure that points to the rows, like the index at the back of a book. The default kind is the **B-tree**: a shallow tree where each step discards most of what is left. Doubling the table barely adds a step.

You ask the database what it intends to do with `EXPLAIN`. Today only read the words **Seq Scan** and **Index**; tomorrow we read whole plans.

---

## 🛠️ The steps

### Step 1 — the sessions

```sql
-- file: 01_play_sessions.sql
-- Day 25 / step 1: the game is live: 100 000 play sessions (millions in a real launch)
CREATE TABLE play_sessions (
    session_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    player_id  integer   NOT NULL,
    game_id    integer   NOT NULL REFERENCES games (game_id),
    started_at timestamp NOT NULL,
    minutes    integer   NOT NULL CHECK (minutes > 0),
    platform   text      NOT NULL,
    crashed    boolean   NOT NULL
);

-- made from arithmetic, not from random(), so everyone gets the same rows
INSERT INTO play_sessions (player_id, game_id, started_at, minutes, platform, crashed)
SELECT 1 + (n * 7919) % 20000,
       CASE WHEN n % 3 = 0 THEN 2 ELSE 1 END,
       TIMESTAMP '2027-09-01' + ((n * 7) % 43200) * INTERVAL '1 minute',
       1 + (n * 31) % 180,
       CASE WHEN (n * 11) % 10 < 5 THEN 'pc'
            WHEN (n * 11) % 10 < 8 THEN 'console'
            ELSE 'mobile' END,
       n % 97 = 0
FROM generate_series(1, 100000) AS n;

ANALYZE play_sessions;

SELECT count(*) AS sessions, count(DISTINCT player_id) AS players FROM play_sessions;
```

- `generate_series(1, 100000)` produces the numbers, and arithmetic turns each number into a row. Everybody gets the same data.

### Step 2 — no index

```sql
-- file: 02_without_index.sql
-- Day 25 / step 2: how would the database find one player? Ask for the plan.
EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions WHERE player_id = 4242;
```

- **Seq Scan**: all 100 000 rows are read, and 99 995 are thrown away by the filter.

### Step 3 — a B-tree index

```sql
-- file: 03_btree.sql
-- Day 25 / step 3: an index on the column we search by
CREATE INDEX play_sessions_player_idx ON play_sessions (player_id);
ANALYZE play_sessions;

EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions WHERE player_id = 4242;

SELECT session_id, game_id, started_at, minutes, platform
FROM play_sessions
WHERE player_id = 4242
ORDER BY started_at;
```

- The plan now says **Bitmap Index Scan**: the index finds where the rows are, then the table is read only there. Five sessions for player 4242.

### Step 4 — a composite index

```sql
-- file: 04_composite.sql
-- Day 25 / step 4: an index on two columns: sorted by game first, then by time
CREATE INDEX play_sessions_game_time_idx ON play_sessions (game_id, started_at);
ANALYZE play_sessions;

-- both columns: the index leads straight to the slice
EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions
WHERE game_id = 2
  AND started_at >= '2027-09-10' AND started_at < '2027-09-11';

-- the first column alone is half of the table or more: reading everything is cheaper
EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions WHERE game_id = 1;

-- the second column alone: the answer depends on the PostgreSQL version (see the notes below)
EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions
WHERE started_at >= '2027-09-10' AND started_at < '2027-09-11';
```

- An index on `(game_id, started_at)` is sorted by game, and inside each game by time, like a phone book sorted by surname, then first name.
- Both columns: the index is used. `game_id = 1` alone is two thirds of the table, so reading everything is cheaper. An index is not used just because it exists.
- The third plan asks for the **second** column only. The PostgreSQL in your browser is new enough (18 or later) to hop over the two game values (a *skip scan*) and still use the index. Older servers, such as PostgreSQL 16, answer with a **Seq Scan**. Do not count on it: design an index for its **first** column.

### Step 5 — `VACUUM`

```sql
-- file: 05_vacuum.sql
-- Day 25 / step 5: mark the pages that hold no old row versions (Day 23); step 6 needs it
VACUUM (ANALYZE) play_sessions;
```

- `VACUUM` cannot run inside a transaction, so this file holds just this one statement. The server does it automatically too (*autovacuum*).

### Step 6 — a covering index

```sql
-- file: 06_covering.sql
-- Day 25 / step 6: a covering index carries the answer itself
CREATE INDEX play_sessions_player_minutes_idx ON play_sessions (player_id) INCLUDE (minutes);
DROP INDEX play_sessions_player_idx;

EXPLAIN (COSTS OFF)
SELECT sum(minutes) FROM play_sessions WHERE player_id = 4242;

SELECT sum(minutes) AS minutes_played FROM play_sessions WHERE player_id = 4242;
```

- `INCLUDE (minutes)` puts the value into the index. The plan says **Index Only Scan**: the table does not have to be read.

### Step 7 — a partial index

```sql
-- file: 07_partial.sql
-- Day 25 / step 7: a partial index holds only the rows you search for: the crashes, about 1 %
CREATE INDEX play_sessions_crash_idx ON play_sessions (started_at) WHERE crashed;
ANALYZE play_sessions;

EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions
WHERE crashed AND started_at >= '2027-09-20'
ORDER BY started_at;

SELECT count(*) AS crashes_after_the_20th FROM play_sessions
WHERE crashed AND started_at >= '2027-09-20';
```

- Only 1 % of sessions crash. `WHERE crashed` indexes just those, so the index is tiny. It can serve only queries that also ask for `crashed`.

### Step 8 — the price

```sql
-- file: 08_cost.sql
-- Day 25 / step 8: indexes are not free: they take space, and every write must update them
SELECT pg_size_pretty(pg_relation_size('play_sessions')) AS the_table;

SELECT indexrelname AS index_name,
       pg_size_pretty(pg_relation_size(indexrelid)) AS size
FROM pg_stat_user_indexes
WHERE relname = 'play_sessions'
ORDER BY indexrelname;
```

- Three of the indexes are about a third of the table's size each. Every `INSERT`, and many `UPDATE`s, must maintain all of them.
- **Index what you search by** (`WHERE`, `JOIN`, `ORDER BY`), check that it is used, and drop what is not.

---

## 🚫 Two statements that fail *(on purpose)*

A unique index over repeated values:

```sql
CREATE UNIQUE INDEX one_session_per_player ON play_sessions (player_id);
```

- *could not create unique index*. A player has several sessions. A unique index is a rule about the data as well as a shortcut.

The same name twice:

```sql
CREATE INDEX play_sessions_crash_idx ON play_sessions (started_at);
```

- *relation "play_sessions_crash_idx" already exists*. Indexes share the namespace of tables. `CREATE INDEX IF NOT EXISTS` skips quietly, but it checks only the **name**, not the columns.

---

## 🔍 Something is missing — on purpose

Support is happy. But the dashboard that counts minutes per game is still slow, and `EXPLAIN` only shows the **intention**. How long does each part really take, and how many rows did it really meet? That is **Day 26**: `EXPLAIN ANALYZE`.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. Why can a B-tree find one player without reading every row?</summary>

It keeps the values sorted in a tree, so each level discards most of the remaining values.
</details>

<details>
<summary>2. There is an index on <code>(game_id, started_at)</code>. Which search is it built for?</summary>

Searches that fix `game_id` first, with or without a time range.
</details>

<details>
<summary>3. Why does a database sometimes ignore an index?</summary>

When a large part of the table matches, reading the whole table is cheaper than jumping around.
</details>

<details>
<summary>4. What does every extra index cost?</summary>

Disk space, and extra work on inserts and updates.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Zeynep:** Three more questions come in every day: a player's sessions in time order, mobile sessions by date, and the people of one department.

Run all the steps first, then create:

1. A **unique** index on `play_sessions (player_id, started_at)`: a player cannot start two sessions at the same minute.
2. A **partial** index on `play_sessions (started_at)` for mobile sessions only.
3. An index on the foreign key `employees (department_id)`, which has none yet.

<details>
<summary>Hints</summary>

1. `CREATE UNIQUE INDEX … ON play_sessions (player_id, started_at);`
2. `… WHERE platform = 'mobile'`.
3. `CREATE INDEX … ON employees (department_id);`
</details>

<div data-widget="checks">

*On the website, **Check my work** shows which of these tasks are done.*

</div>

---

<details>
<summary>💻 Run it on your computer (optional)</summary>

The website runs a real PostgreSQL inside your browser, so you need nothing installed.
If you want your own server and have never used Docker, start with [Appendix A](../../appendix/a-docker/README.md). Run the files in order:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day25-indexes/01_play_sessions.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day25-indexes/01_play_sessions.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `08_…`. (Run Days 1 to 24 first.) Your server may be an older PostgreSQL than the one in the browser, so some plans can differ.
</details>

---

**Vocabulary:** index · sequential scan · B-tree · composite index · covering index · index only scan · partial index · `VACUUM`

**Next:** Day 26 — `EXPLAIN ANALYZE`: why is the dashboard so slow?
