# Day 22 — Transactions and ACID: all of it, or none of it

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how to group several statements into one **transaction** with `BEGIN`, `COMMIT`, `ROLLBACK` and `SAVEPOINT`, and what the four letters of **ACID** promise. **Week 4 begins: the real world.**

**Code today:** four steps and two errors on purpose.

---

## 🔁 Remember Days 7 and 14

- Day 7: a `CHECK` constraint refuses a row that breaks a rule, such as a negative budget.
- Day 14: an upsert made one command safe to run twice. Today we make **several** commands safe together.

---

## 📖 The story

Monday, the first day of Week 4.

> **Ingrid:** Marketing has people now. Move 10 000 from Programming's budget to Marketing.
>
> **Marek:** Two updates. Done in a minute.
>
> **Priya:** And if the laptop dies after the first one?
>
> **Marek:** Then… Programming is 10 000 poorer and Marketing did not get it.
>
> **Ingrid:** Money that leaves one account and arrives nowhere. That is the one thing that must never happen.
>
> **Emre:** So the two updates must be **one** action. Either both happen or neither does. The database calls that a transaction.

---

## 🧠 A transaction, and ACID

![BEGIN, two updates, then COMMIT keeps both or ROLLBACK keeps neither](transaction.svg)

`BEGIN` opens a transaction, `COMMIT` keeps everything in it, `ROLLBACK` throws everything away. Databases promise four things, remembered as **ACID**:

| Letter | Promise | In our story |
|---|---|---|
| **A**tomicity | all of it or none of it | no half transfer |
| **C**onsistency | the rules (keys, checks) hold after the transaction | no negative budget |
| **I**solation | others do not see your unfinished work | tomorrow's lesson |
| **D**urability | once `COMMIT` answers, the change survives a crash | it was written to a log on disk first |

You have used transactions all along: a single statement outside `BEGIN` is committed on its own (**autocommit**).

---

## 🛠️ The steps

### Step 1 — before

```sql
-- file: 01_before.sql
-- Day 22 / step 1: the budgets before anything moves
SELECT department_name, budget FROM departments ORDER BY department_name;

SELECT sum(budget) AS all_budgets FROM departments;
```

- Eight budgets, **870 000.50** in total. Audio's budget is unknown, and `sum` skips it. This total is our receipt: a transfer must not change it.

### Step 2 — the transfer

```sql
-- file: 02_transfer.sql
BEGIN;
-- Day 22 / step 2: move 10 000 from Programming to Marketing, as one unit
UPDATE departments SET budget = budget - 10000 WHERE department_name = 'Programming';
UPDATE departments SET budget = budget + 10000 WHERE department_name = 'Marketing';
COMMIT;

SELECT department_name, budget FROM departments
WHERE department_name IN ('Marketing', 'Programming')
ORDER BY department_name;

SELECT sum(budget) AS all_budgets FROM departments;
```

- Both updates sit between `BEGIN` and `COMMIT`. Programming has 240 000, Marketing 100 000, and the total has not moved.

### Step 3 — look before you keep

```sql
-- file: 03_rollback.sql
BEGIN;
-- Day 22 / step 3: inside a transaction you can look at a change before you keep it
UPDATE departments SET budget = 0;
SELECT sum(budget) AS inside_the_transaction FROM departments;
ROLLBACK;

SELECT sum(budget) AS after_rollback FROM departments;
```

- `UPDATE` without `WHERE` set every budget to 0 (Marek's nightmare from Day 3). Inside the transaction we can see it: the sum is 0.
- `ROLLBACK` undoes it. A careful person works like this with any risky change: `BEGIN`, change, **look**, then `COMMIT` or `ROLLBACK`.

### Step 4 — `SAVEPOINT`

```sql
-- file: 04_savepoint.sql
BEGIN;
-- Day 22 / step 4: a savepoint is a bookmark inside a transaction
UPDATE departments SET budget = budget - 10000 WHERE department_name = 'Art';
UPDATE departments SET budget = budget + 10000 WHERE department_name = 'QA';
SAVEPOINT first_move;

UPDATE departments SET budget = budget - 50000 WHERE department_name = 'Art';
UPDATE departments SET budget = budget + 50000 WHERE department_name = 'Finance';
ROLLBACK TO SAVEPOINT first_move;
COMMIT;

SELECT department_name, budget FROM departments
WHERE department_name IN ('Art', 'Finance', 'QA')
ORDER BY department_name;
```

- A savepoint is a bookmark. `ROLLBACK TO SAVEPOINT` undoes only what came **after** it: the second, too large transfer disappears, the first one stays, and the transaction goes on to `COMMIT`.
- Result: Art 190 000, QA 90 000, Finance unchanged.

---

## 🚫 Two statements that fail *(on purpose)*

A transfer that would break a rule:

```sql
BEGIN;
UPDATE departments SET budget = budget + 100000 WHERE department_name = 'Marketing';
UPDATE departments SET budget = budget - 100000 WHERE department_name = 'QA';
COMMIT;
```

- QA would fall below zero, so the second update is refused by `budget_not_negative`. Now run `SELECT department_name, budget FROM departments;`: Marketing did **not** get the 100 000 either. That is atomicity and consistency together.

A savepoint that does not exist:

```sql
BEGIN;
ROLLBACK TO SAVEPOINT nowhere;
ROLLBACK;
```

- *savepoint "nowhere" does not exist*.

### What happens after an error inside a transaction

In `psql`, one failed statement **aborts** the whole transaction. Every later statement is refused until you end it:

```text
BEGIN;
BEGIN
SELECT 1/0;
ERROR:  division by zero
SELECT 1;
ERROR:  current transaction is aborted, commands ignored until end of transaction block
COMMIT;
ROLLBACK
```

- Read the last line: even `COMMIT` answers `ROLLBACK`. Nothing from an aborted transaction is ever kept. The website ends a failed transaction for you, so that you can go on.

---

## 🔍 Something is missing — on purpose

Ingrid's transfer is safe. But Ingrid is not alone: the new accountant, Omar, opens the same budgets at the same moment. What does Omar see while Ingrid has not committed yet? That is **Day 23**: isolation.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. The power fails after the first <code>UPDATE</code> but before <code>COMMIT</code>. What is in the database?</summary>

Neither change. An unfinished transaction is rolled back when the server restarts.
</details>

<details>
<summary>2. In psql, a statement inside <code>BEGIN</code> fails and you type <code>COMMIT</code>. What happens?</summary>

PostgreSQL answers `ROLLBACK`: an aborted transaction can only be thrown away.
</details>

<details>
<summary>3. What does <code>ROLLBACK TO SAVEPOINT</code> undo?</summary>

Only the work done after the savepoint. The transaction stays open.
</details>

<details>
<summary>4. Which letter of ACID stops Marketing from receiving money when QA's update is refused?</summary>

Atomicity: all of the transaction or none of it. (The `CHECK` that refused the update is consistency.)
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Ingrid:** Audio finally needs a budget. Move 15 000 from Production to Audio. In one transaction, please.

Run all the steps first, then:

1. In **one** transaction, take 15 000 from Production and give it to Audio.
2. Audio's budget is unknown (NULL). Count it as starting from 0.
3. The total of all budgets must not change.

<details>
<summary>Hints</summary>

1. `BEGIN; UPDATE …; UPDATE …; COMMIT;`
2. Think about `NULL + 15000` (Day 2). If Audio stays NULL after your transfer, the money has vanished.
3. `COALESCE(budget, 0) + 15000`.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day22-transactions-and-acid/01_before.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day22-transactions-and-acid/01_before.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `04_…`. (Run Days 1 to 21 first.)
</details>

---

**Vocabulary:** transaction · `BEGIN` · `COMMIT` · `ROLLBACK` · `SAVEPOINT` · autocommit · atomicity · consistency · isolation · durability · write-ahead log

**Next:** Day 23 — isolation and MVCC: two accountants, one budget.
