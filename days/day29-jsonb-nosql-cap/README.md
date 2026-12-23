# Day 29 — JSONB, NoSQL and CAP: save files and the leaderboard

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to keep documents in a **JSONB** column, search them with a **GIN** index, and what **document** and **key-value** stores, **CAP** and **BASE** mean.

**Code today:** six steps and two errors on purpose.

---

## 🔁 Remember Days 6, 14 and 25

- Day 6: repeating a fact in many rows leads to anomalies.
- Day 14: each independent fact gets its own place.
- Day 25: an index makes one kind of search fast, and costs space and writes.

---

## 📖 The story

> **Marek:** The save file gets new things every week. Keys! Kites! Just put everything in one box.
>
> **Priya:** And when the box has `"levl"` instead of `"level"`?
>
> **Burak:** Both of you are right. A document is good for data that changes shape and is read as a whole. It is bad for data you need to protect with rules.

---

## 🧠 Columns for what is fixed, a document for what is not

![Four shapes of storing data](stores.svg)

**JSON** writes data as keys and values that can be nested: `{"level": 3, "inventory": ["lantern"]}`. PostgreSQL's **`jsonb`** type stores it in a binary form that can be searched and indexed.

A rule of thumb: what you join, filter, sum or protect belongs in **columns**. What differs from row to row and travels together can live in a **document**.

---

## 🛠️ The steps

### Step 1 — the save files

```sql
-- file: 01_saves.sql
-- Day 29 / step 1: one save file per player, stored as a JSON document
CREATE TABLE player_saves (
    player_id integer PRIMARY KEY REFERENCES players (player_id),
    save      jsonb   NOT NULL CHECK (jsonb_typeof(save) = 'object')
);

INSERT INTO player_saves (player_id, save)
SELECT n,
       jsonb_build_object(
           'level', 1 + (n * 7) % 40,
           'coins', (n * 137) % 5000,
           'inventory', CASE WHEN n % 500 = 42 THEN jsonb_build_array('lantern', 'map', 'golden_key')
                             WHEN n % 3 = 0 THEN jsonb_build_array('lantern', 'map')
                             ELSE jsonb_build_array('lantern') END,
           'settings', jsonb_build_object('language', CASE WHEN n % 4 = 0 THEN 'tr' ELSE 'en' END)
       )
       -- only some saves have this key: a document needs no fixed columns
       || CASE WHEN n % 1000 = 7 THEN jsonb_build_object('kite_colour', 'red') ELSE '{}'::jsonb END
FROM generate_series(1, 20000) AS n;

ANALYZE player_saves;

SELECT count(*) AS saves FROM player_saves;
```

- The `CHECK` accepts only JSON **objects**. The foreign key still works: the player is a column, not a key inside the box.

### Step 2 — reading inside

```sql
-- file: 02_reading.sql
-- Day 29 / step 2: -> gives JSON, ->> gives text; missing keys give NULL
SELECT player_id,
       save -> 'level'                 AS level_json,
       (save ->> 'coins')::integer     AS coins,
       save -> 'inventory' ->> 0       AS first_item,
       save -> 'settings' ->> 'language' AS language,
       save ->> 'kite_colour'          AS kite_colour
FROM player_saves
WHERE player_id IN (7, 42)
ORDER BY player_id;
```

- `->` returns JSON, `->>` returns text, which you cast when you need a number.
- Player 42 has no `kite_colour`. The result is `NULL`, not an error.

### Step 3 — searching inside

```sql
-- file: 03_searching.sql
-- Day 29 / step 3: who owns the golden key? @> means "contains"
EXPLAIN (COSTS OFF)
SELECT player_id FROM player_saves WHERE save @> '{"inventory": ["golden_key"]}';

SELECT count(*) AS owners FROM player_saves WHERE save @> '{"inventory": ["golden_key"]}';
```

- `@>` asks whether the document **contains** this piece. Without an index, all 20 000 saves are read to find 40.

### Step 4 — a GIN index

```sql
-- file: 04_gin_index.sql
-- Day 29 / step 4: a GIN index lists, for every key and value, the rows that contain it
CREATE INDEX player_saves_save_idx ON player_saves USING gin (save);
ANALYZE player_saves;

EXPLAIN (COSTS OFF)
SELECT player_id FROM player_saves WHERE save @> '{"inventory": ["golden_key"]}';

SELECT player_id FROM player_saves
WHERE save @> '{"inventory": ["golden_key"]}'
ORDER BY player_id
LIMIT 5;
```

- A B-tree sorts whole values. A **GIN** index (*generalised inverted index*) goes the other way: for each key and value it lists the rows that contain it.

### Step 5 — changing a document

```sql
-- file: 05_changing.sql
-- Day 29 / step 5: change one key; the row is still rewritten as a whole
UPDATE player_saves
SET save = jsonb_set(save, '{level}', to_jsonb((save ->> 'level')::integer + 1))
WHERE player_id = 42;

UPDATE player_saves
SET save = save || '{"kite_colour": "blue"}'
WHERE player_id = 42;

SELECT jsonb_pretty(save) AS save FROM player_saves WHERE player_id = 42;
```

- `jsonb_set` replaces one place; `||` merges two objects.
- You changed one key, but PostgreSQL wrote a whole new row version (Day 23). Large documents that change often are expensive.

### Step 6 — the leaderboard

```sql
-- file: 06_leaderboard.sql
-- Day 29 / step 6: the leaderboard: the top five by coins
SELECT rank() OVER (ORDER BY (s.save ->> 'coins')::integer DESC) AS place,
       s.player_id,
       p.country,
       (s.save ->> 'coins')::integer AS coins
FROM player_saves AS s
JOIN players AS p ON p.player_id = s.player_id
ORDER BY place, s.player_id
LIMIT 5;
```

- The window functions of Day 21 work on values from inside a document. Four players share first place.
- A busy game reads its leaderboard all the time, so it is often kept ready somewhere fast, as Day 26 did with totals.

---

## 🧠 Other shapes of database

**NoSQL** is a family name for databases that are not built around tables:

| Kind | Stores | Good for |
|------|--------|----------|
| Key-value | a value under a key | sessions, caches, counters, leaderboards |
| Document | JSON-like documents | content whose shape varies |
| Wide-column | huge tables split over many machines | very large streams of events |
| Graph | nodes and the links between them | friends of friends, routes |

**CAP:** when a database is spread over several machines and the network between them breaks (**partition**), it cannot both answer every request (**availability**) and guarantee that every answer is the latest (**consistency**). It has to choose.

**BASE** (*basically available, soft state, eventually consistent*) describes systems that keep answering and let the copies agree **a little later**. That is fine for a like counter and wrong for a salary.

**Polyglot persistence** means using more than one kind, each for what it does well. Every extra store is also one more thing to back up, secure and keep in step, so add one only for a reason. PostgreSQL with `jsonb` often covers the document case on its own.

### ☁️ Cloud box: the same stores, run by somebody else

Cloud providers offer key-value caches, document databases and wide-column stores as **managed services**: they handle the machines, copies and backups. You still design the keys, decide what may be a little old, and pay for what you read and write.

---

## 🚫 Two statements that fail *(on purpose)*

Broken JSON:

```sql
SELECT '{"level": 3,}'::jsonb;
```

- *invalid input syntax for type json*. The comma before `}` is not allowed; a `jsonb` column never holds a broken document.

A list where an object is expected:

```sql
UPDATE player_saves SET save = '[1, 2]' WHERE player_id = 1;
```

- *violates check constraint "player_saves_save_check"*. Without our `CHECK`, any valid JSON would be accepted.

---

## 🔍 Something is missing — on purpose

Everything the studio knows is on one server under Burak's desk. It is old, and it has started to make a noise. That is **Day 30**: backup, migrations and the move to the cloud.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. What is the difference between <code>-&gt;</code> and <code>-&gt;&gt;</code>?</summary>

Use `->` to go deeper into the document and `->>` when you want the value as text.
</details>

<details>
<summary>2. What happens when you ask for a key that a document does not have?</summary>

The result is `NULL`, without any warning. A typing mistake in a key looks exactly like missing data.
</details>

<details>
<summary>3. What does a GIN index on a JSONB column do?</summary>

That is why `@>` can find the matching rows without reading every document.
</details>

<details>
<summary>4. What does the CAP theorem say about a distributed database during a network partition?</summary>

When two parts cannot talk, a node either refuses the request or answers with what it has, which may be old.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Hana:** Level 40 players should get a badge. And give player 42 a paper kite, keeping the rest.

Run all the steps first, then:

1. Add `"badge": "veteran"` to every save whose level is 40.
2. Create an index on the level **inside** the document, as a number.
3. Add `"paper_kite"` to player 42's inventory without losing what is there.

<details>
<summary>Hints</summary>

1. `UPDATE … SET save = jsonb_set(save, '{badge}', '"veteran"') WHERE (save ->> 'level')::integer = 40;`
2. `CREATE INDEX … ON player_saves (((save ->> 'level')::integer));`
3. `jsonb_set(save, '{inventory}', (save -> 'inventory') || '"paper_kite"')`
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day29-jsonb-nosql-cap/01_saves.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day29-jsonb-nosql-cap/01_saves.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for the other files up to `06_…`. (Run Days 1 to 28 first.)
</details>

---

**Vocabulary:** JSON · `jsonb` · containment · GIN · document store · key-value store · NoSQL · CAP · BASE · polyglot persistence

**Next:** Day 30 — backup, migrations and the cloud: the final crisis.
