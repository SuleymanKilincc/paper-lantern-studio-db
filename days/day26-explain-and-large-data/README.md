# Day 26 — EXPLAIN ANALYZE: why is the dashboard so slow?

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to read a query plan with `EXPLAIN ANALYZE`, what **estimated** and **actual** rows are, why a function around a column can switch an index off, and when a ready-made total (**denormalisation**) is worth its price.

**Code today:** six steps and two errors on purpose.

---

## 🔁 Remember Days 13, 18 and 25

- Day 13: a normalised design stores every fact once.
- Day 18: `GROUP BY` turns many rows into one total per group.
- Day 25: an index is a sorted shortcut, and `EXPLAIN` shows what the database intends to do.

---

## 📖 The story

The studio has a dashboard now: minutes played, per country and per day. Zeynep opens it every morning, and every morning she waits.

> **Zeynep:** I ask for six numbers, one per country. Why does that take so long?
>
> **Marek:** Bigger server. I keep saying it.
>
> **Burak:** A bigger server does the same wasted work, only faster. `EXPLAIN` told us what the database plans to do. Today we ask what it really did.

---

## 🧠 A plan is a tree, read from the inside out

`EXPLAIN` shows the plan. `EXPLAIN ANALYZE` **runs the statement** and writes the truth next to the guess:

- `rows=` in the first brackets is the **estimate**, taken from statistics (`ANALYZE` collects them).
- `actual rows=` is what really came out.
- `loops=` says how many times that step ran.

Each indented line feeds the line above it. Read the deepest lines first.

---

## 🛠️ The steps

### Step 1 — the players

```sql
-- file: 01_players.sql
-- Day 26 / step 1: 20 000 players to go with the sessions, "random" but the same for everybody
SELECT setseed(0.26);

CREATE TABLE players (
    player_id integer PRIMARY KEY,
    country   text    NOT NULL,
    joined_on date    NOT NULL
);

INSERT INTO players (player_id, country, joined_on)
SELECT n,
       (ARRAY['TR', 'PL', 'KR', 'SE', 'BR', 'JP'])[1 + floor(random() * 6)::int],
       DATE '2027-08-01' + floor(random() * 60)::int
FROM generate_series(1, 20000) AS n
ORDER BY n;

ANALYZE players;

SELECT country, count(*) AS players FROM players GROUP BY country ORDER BY country;
```

- `setseed` fixes the "random" numbers, so your players are the same as everybody else's.

### Step 2 — one lookup per player

```sql
-- file: 02_one_lookup_per_player.sql
-- Day 26 / step 2: minutes per country, the way the dashboard does it: one lookup per player
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT p.country,
       sum((SELECT sum(s.minutes) FROM play_sessions AS s WHERE s.player_id = p.player_id)) AS minutes
FROM players AS p
GROUP BY p.country
ORDER BY p.country;
```

- Look at **`loops=20000`**: the inner query ran once for every player. Each run is cheap, thanks to the index from Day 25, but twenty thousand cheap things are not cheap.
- This is a very common shape in real programs: fetch a list, then ask one more question for every item of it.

### Step 3 — one join

```sql
-- file: 03_one_join.sql
-- Day 26 / step 3: the same answer with one join
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT p.country, sum(s.minutes) AS minutes
FROM players AS p
JOIN play_sessions AS s ON s.player_id = p.player_id
GROUP BY p.country
ORDER BY p.country;

SELECT p.country, sum(s.minutes) AS minutes
FROM players AS p
JOIN play_sessions AS s ON s.player_id = p.player_id
GROUP BY p.country
ORDER BY p.country;
```

- Each table is now read **once**, and no line repeats. The estimated **cost** at the top is far lower.
- A **sequential scan** is the right choice here: the question needs every session anyway.

### Step 4 — a function on the column

```sql
-- file: 04_function_on_a_column.sql
-- Day 26 / step 4: an index on the time, and two ways of asking for one day
CREATE INDEX play_sessions_started_idx ON play_sessions (started_at);
ANALYZE play_sessions;

-- a function around the column: the index cannot help
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT count(*) FROM play_sessions
WHERE started_at::date = '2027-09-10';

-- the column left alone, the day written as a range
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT count(*) FROM play_sessions
WHERE started_at >= '2027-09-10' AND started_at < '2027-09-11';
```

- The first plan is a **Seq Scan** that reads all 100 000 rows and reports **`Rows Removed by Filter`**: that number is wasted work.
- The index is sorted by `started_at`, not by `started_at::date`. Written as a range, the same question uses the index.
- Compare the guess with the truth in the first plan too: the database cannot know well how many rows a function result matches.

### Step 5 — keep the totals ready

```sql
-- file: 05_summary_table.sql
-- Day 26 / step 5: keep the totals ready: one row per day and game (denormalisation on purpose)
CREATE TABLE daily_play_stats (
    play_date date    NOT NULL,
    game_id   integer NOT NULL REFERENCES games (game_id),
    sessions  integer NOT NULL,
    minutes   integer NOT NULL,
    PRIMARY KEY (play_date, game_id)
);

INSERT INTO daily_play_stats (play_date, game_id, sessions, minutes)
SELECT started_at::date, game_id, count(*), sum(minutes)
FROM play_sessions
GROUP BY started_at::date, game_id;

ANALYZE daily_play_stats;

EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT * FROM daily_play_stats WHERE play_date = '2027-09-10';

SELECT * FROM daily_play_stats WHERE play_date = '2027-09-30' ORDER BY game_id;
```

- `daily_play_stats` has 60 rows instead of 100 000: one per day and game. The dashboard reads two of them.
- This is **denormalisation**: a fact that can be computed is stored a second time, on purpose, because it is read far more often than it changes.

### Step 6 — a copy goes stale

```sql
-- file: 06_stale_and_refresh.sql
-- Day 26 / step 6: a copy goes stale; refresh the day that changed
INSERT INTO play_sessions (player_id, game_id, started_at, minutes, platform, crashed)
VALUES (4242, 1, TIMESTAMP '2027-09-30 22:15', 40, 'pc', false);

SELECT 'sessions' AS source, sum(minutes) AS minutes
FROM play_sessions WHERE game_id = 1 AND started_at >= '2027-09-30'
UNION ALL
SELECT 'summary', minutes FROM daily_play_stats WHERE game_id = 1 AND play_date = '2027-09-30'
ORDER BY source;

INSERT INTO daily_play_stats (play_date, game_id, sessions, minutes)
SELECT started_at::date, game_id, count(*), sum(minutes)
FROM play_sessions
WHERE started_at >= '2027-09-30' AND started_at < '2027-10-01'
GROUP BY started_at::date, game_id
ON CONFLICT (play_date, game_id)
DO UPDATE SET sessions = excluded.sessions, minutes = excluded.minutes;

SELECT * FROM daily_play_stats WHERE play_date = '2027-09-30' ORDER BY game_id;
```

- After the new session, the two sources disagree. The summary does not update itself.
- The refresh recomputes only the day that changed, with the **UPSERT** of Day 14. Who runs it, and how often, is now a decision somebody has to make.

### ☁️ Cloud box: more load than one server can take

When the plan is good and the server is still busy, there are two directions:

- **Vertical scaling:** a bigger machine (more CPU, memory, faster disk). Nothing in your program changes, but there is a largest machine.
- **Horizontal scaling:** more machines. The usual first step is a **read replica**: a copy that receives every change from the main server (**primary**) and answers read-only questions, such as dashboards. Writes still go to the primary.

A replica can be a moment behind (**replication lag**), so it is wrong for "I just saved it, show it to me". Cloud providers let you add a replica in a few clicks; the decision about which query may be slightly old is still yours.

![One bigger server, or a primary with read replicas](scaling.svg)

---

## 🚫 Two statements that fail *(on purpose)*

Timing without running:

```sql
EXPLAIN (TIMING) SELECT * FROM players;
```

- *EXPLAIN option TIMING requires ANALYZE*. There is nothing to time if the statement does not run.

Filling a day that is already filled:

```sql
INSERT INTO daily_play_stats (play_date, game_id, sessions, minutes)
VALUES ('2027-09-30', 1, 1, 1);
```

- *duplicate key value violates unique constraint "daily_play_stats_pkey"*. The primary key keeps one total per day and game. That is why the refresh says `ON CONFLICT`.

**Be careful:** `EXPLAIN ANALYZE` on a `DELETE` or `UPDATE` really does it. Wrap it in a transaction and roll back. This one is not an error: the count inside shows 0, and afterwards the rows are back.

```sql
BEGIN;
EXPLAIN (ANALYZE) DELETE FROM daily_play_stats;
SELECT count(*) AS rows_inside_the_transaction FROM daily_play_stats;
ROLLBACK;
```

---

## 🔍 Something is missing — on purpose

Marek wants everybody to see the dashboard, so he is about to give the whole database to the whole studio. The `employees` table has salaries in it. That is **Day 27**: views, roles and `GRANT`.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. What does <code>EXPLAIN ANALYZE</code> do that <code>EXPLAIN</code> does not?</summary>

It really runs the statement, so it shows actual row counts and loops next to the estimates. A `DELETE` really deletes.
</details>

<details>
<summary>2. A plan line says <code>loops=20000</code>. What does it mean?</summary>

The step ran 20 000 times, once for every row of the step above it. Its other numbers are per run.
</details>

<details>
<summary>3. Why could <code>started_at::date = '2027-09-10'</code> not use the index on <code>started_at</code>?</summary>

The index knows the order of `started_at`, not of `started_at::date`. Write the condition as a range on the bare column.
</details>

<details>
<summary>4. What is the price of a summary table such as <code>daily_play_stats</code>?</summary>

It is a second copy of a fact. Somebody must keep it up to date, or it answers with old numbers.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Zeynep:** Support wants a player's total at once, and somebody will keep writing `started_at::date`.

Run all the steps first, then:

1. Create a table `player_totals` (`player_id` as primary key, `sessions`, `minutes`) filled from `play_sessions`.
2. Add one new session for player 4242, then bring `player_totals` up to date for that player.
3. Create an index that makes `WHERE started_at::date = '2027-09-10'` use an index, without rewriting the query.

<details>
<summary>Hints</summary>

1. `CREATE TABLE player_totals AS SELECT player_id, count(*) AS sessions, sum(minutes) AS minutes FROM play_sessions GROUP BY player_id;` then `ALTER TABLE player_totals ADD PRIMARY KEY (player_id);`
2. `INSERT … ON CONFLICT (player_id) DO UPDATE SET …`, computing only player 4242.
3. An index can be built on an **expression**: `CREATE INDEX … ON play_sessions ((started_at::date));`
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day26-explain-and-large-data/01_players.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day26-explain-and-large-data/01_players.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for the other files up to `06_…`. (Run Days 1 to 25 first.)
</details>

---

**Vocabulary:** query plan · `EXPLAIN ANALYZE` · estimate · loops · denormalisation · summary table · vertical scaling · horizontal scaling · read replica · replication lag

**Next:** Day 27 — a staff list without salaries.
