# Day 30 — Backup, migrations and the cloud: the move

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to change a schema with **migrations**, how **backup** and **restore** work, how to prove that nothing was lost, and what **point-in-time recovery** gives you.

**Code today:** five steps and two errors on purpose. This is the **final crisis**.

---

## 🔁 Remember Days 22, 27 and 28

- Day 22: a transaction happens completely or not at all.
- Day 27: roles and grants say who may do what.
- Day 28: an audit trail says who changed what.

---

## 📖 The story

> **Burak:** The server under my desk is dying. We move to a managed database in the cloud this week.
>
> **Marek:** Easy. Copy the files, switch the address.
>
> **Ingrid:** And if half of my numbers do not arrive?
>
> **Emre:** Then we will know, because we will write down what "everything arrived" means **before** we move.

Halfway through the copy, the old server stops for good. What the team has is what it prepared.

---

## 🧠 Changes you can replay, copies you have tested

![A full backup, the log of changes after it, and a point to return to](recovery.svg)

A **migration** is a numbered script that changes the schema or the data. A table records which numbers a database already has, so the same changes can be applied to every copy in the same order.

A **backup** is a copy kept **somewhere else**. PostgreSQL's `pg_dump` writes one database to a file and `pg_restore` loads it into another server. A backup is only proven when it has been restored and checked.

---

## 🛠️ The steps

### Step 1 — the migration log

```sql
-- file: 01_migration_log.sql
-- Day 30 / step 1: write down which changes this database already has
CREATE TABLE schema_migrations (
    version    integer PRIMARY KEY,
    name       text    NOT NULL,
    applied_on date    NOT NULL DEFAULT CURRENT_DATE
);

INSERT INTO schema_migrations (version, name)
VALUES (0, 'everything built on days 1 to 29');

SELECT version, name FROM schema_migrations ORDER BY version;
```

- Version 0 is the starting point: everything you built so far.

### Step 2 — migration 1

```sql
-- file: 02_migration_1.sql
BEGIN;
-- Day 30 / step 2: migration 1: players get a status. All of it happens, or none of it.
ALTER TABLE players ADD COLUMN status text;

UPDATE players SET status = 'active';

ALTER TABLE players ALTER COLUMN status SET NOT NULL;
ALTER TABLE players ALTER COLUMN status SET DEFAULT 'active';
ALTER TABLE players ADD CONSTRAINT players_status_check CHECK (status IN ('active', 'closed'));

INSERT INTO schema_migrations (version, name) VALUES (1, 'players get a status');
COMMIT;

SELECT version, name FROM schema_migrations ORDER BY version;
```

- The safe order for a new required column: **add** it, **fill** it, then **require** it.
- The log row is written inside the same transaction, so the log cannot claim a change that did not happen.
- On a big, busy table some of these statements hold a lock for a while (Day 24). Real teams then split a migration into smaller steps.

### Step 3 — what does "complete" mean?

```sql
-- file: 03_manifest.sql
-- Day 30 / step 3: before the move, note what "complete" looks like
CREATE TABLE move_manifest AS
SELECT 'employees' AS table_name, count(*) AS row_count, sum(salary) AS total FROM employees
UNION ALL
SELECT 'departments', count(*), sum(budget) FROM departments
UNION ALL
SELECT 'players', count(*), NULL FROM players
UNION ALL
SELECT 'play_sessions', count(*), sum(minutes) FROM play_sessions
UNION ALL
SELECT 'player_saves', count(*), NULL FROM player_saves;

SELECT * FROM move_manifest ORDER BY table_name;
```

- Row counts and a few totals, noted before the move. Cheap to make, and it turns "looks fine" into a yes or no.

### Step 4 — rehearse the check

```sql
-- file: 04_restore_rehearsal.sql
-- Day 30 / step 4: rehearse the check on a copy (a copy inside the same server is NOT a backup)
DROP SCHEMA IF EXISTS restored CASCADE;
CREATE SCHEMA restored;

CREATE TABLE restored.employees AS TABLE public.employees;

-- something went wrong on the way: one person did not arrive
DELETE FROM restored.employees WHERE employee_id = 200;

SELECT m.row_count AS expected, (SELECT count(*) FROM restored.employees) AS arrived
FROM move_manifest AS m
WHERE m.table_name = 'employees';
```

- One row is missing, and the numbers say so at once.
- This is only a rehearsal: a copy on the same server dies with that server.

### Step 5 — find and repair

```sql
-- file: 05_find_the_difference.sql
-- Day 30 / step 5: which rows are missing? repair them, then check again
SELECT employee_id, full_name FROM public.employees
EXCEPT
SELECT employee_id, full_name FROM restored.employees
ORDER BY employee_id;

INSERT INTO restored.employees
SELECT * FROM public.employees
EXCEPT
SELECT * FROM restored.employees;

SELECT count(*) AS still_different
FROM (SELECT * FROM public.employees EXCEPT SELECT * FROM restored.employees) AS d;
```

- `EXCEPT` (Day 19) lists what is in the original and not in the copy. Run it both ways when rows may also have been added or changed.

### ☁️ Cloud box: the move itself

A **managed database** is PostgreSQL that a cloud provider runs: it patches the server, takes backups and can keep a standby copy ready. Moving to it usually looks like this:

1. Create the new database and its **roles** (they are not part of a dump).
2. **Dump** the old one and **restore** into the new one.
3. Check the manifest, the permissions and the application.
4. Switch the connection address, over **SSL**, with new secrets.

**Point-in-time recovery (PITR):** PostgreSQL writes every change to its **WAL** (Day 22) before anything else. A full backup plus the log kept since then can rebuild the database as it was at any chosen minute, for example one minute before the `DELETE` without a `WHERE`. Managed services offer this as a setting. Check **how far back** it reaches, and try a restore before you need one.

A provider keeps the machines running. What should be backed up, who may see it, and whether a restore was ever tested remain your questions.

---

## 🚫 Two statements that fail *(on purpose)*

A migration that breaks halfway:

```sql
BEGIN;
ALTER TABLE players ADD COLUMN nickname text;
ALTER TABLE players ADD COLUMN status text;
COMMIT;
```

- *column "status" of relation "players" already exists*. The first statement had worked, but the whole transaction was undone. There is no `nickname` column; run `SELECT * FROM players LIMIT 1;` to see.

The same migration recorded twice:

```sql
INSERT INTO schema_migrations (version, name)
VALUES (1, 'players get a status');
```

- *duplicate key value violates unique constraint "schema_migrations_pkey"*. The log is what stops a script from running twice.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. What is a migration?</summary>

Each change is written as a script with a number, and the database records which ones it already has.
</details>

<details>
<summary>2. Why did the failing migration leave no <code>nickname</code> column?</summary>

In PostgreSQL schema changes are transactional too, so a half-done migration does not exist.
</details>

<details>
<summary>3. What does <code>pg_dump</code> of one database leave out?</summary>

Roles live in the server, not in one database. Dump them separately with `pg_dumpall`.
</details>

<details>
<summary>4. When is a backup proven to work?</summary>

A backup that was never restored is a hope, not a backup.
</details>

</div>

---

## 🧩 The final crisis (optional, for coders)

> **Zeynep:** The new server is up. Support starts on Monday, and marketing wants a newsletter.

Run all the steps first, then:

1. Write **migration 2** as one transaction: `players` gets `newsletter` (boolean, required, `false` by default), and the log records version 2.
2. Create a view `player_overview`: every player with `player_id`, `country`, `sessions` and `minutes` (players with no session show 0).
3. Create a role `support_reader` that can read the view but no column of `players`.

This uses transactions (Day 22), joins and grouping (Days 17, 18), views and roles (Day 27) and migrations (today).

<details>
<summary>Hints</summary>

1. `BEGIN; ALTER TABLE players ADD COLUMN newsletter boolean NOT NULL DEFAULT false; INSERT INTO schema_migrations … ; COMMIT;`
2. `FROM players LEFT JOIN play_sessions … GROUP BY players.player_id` with `count(session_id)` and `coalesce(sum(minutes), 0)`.
3. `CREATE ROLE support_reader NOLOGIN;` then `GRANT` only on the view.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day30-backup-migrations-and-cloud/01_migration_log.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day30-backup-migrations-and-cloud/01_migration_log.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for the other files up to `05_…`. (Run Days 1 to 29 first.)

To try a real backup and restore (in the Docker setup, after the steps). These commands run inside the container:

```bash
docker exec company-postgres pg_dump -U company_user -d company_db -Fc -f /tmp/company.dump
docker exec company-postgres createdb -U company_user company_new
docker exec company-postgres pg_restore -U company_user -d company_new /tmp/company.dump
docker exec company-postgres psql -U company_user -d company_new -c "SELECT count(*) FROM employees"
docker exec company-postgres pg_dumpall -U company_user --roles-only
```

The last command lists the roles. It also prints password hashes, so treat its output as a secret. Remove the copy afterwards with `docker exec company-postgres dropdb -U company_user company_new`.
</details>

---

**Vocabulary:** migration · backup · restore · `pg_dump` · `pg_restore` · manifest · WAL · point-in-time recovery · managed database

---

## 🎓 Thirty days

On Day 1 the studio had one table of departments, without even a key. Now it has people, games, sessions and save files; rules that hold when someone is tired; questions answered with joins and windows; two accountants who do not overwrite each other; and a way back after a bad day.

> **Hana:** I can see it now. All of it.
>
> **Emre:** Then draw the next one. You know how to start: what are the things, what do we know about them, and how are they related?

Try it with something of your own: a library, a sports club, a shop. Draw the ER model (Day 8), check the normal forms (Days 12 to 14), build it, fill it, ask it questions, and break it on purpose.
