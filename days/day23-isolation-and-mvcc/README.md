# Day 23 — Isolation and MVCC: two accountants, one budget

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** what one transaction can see of another one that is running at the same time: **isolation levels**, **snapshots**, row versions (**MVCC**), and why sometimes the right answer is "try again".

**Code today:** four single-session steps, six recorded two-session stories and two errors on purpose.

---

## 🔁 Remember Day 22

- A transaction is all or nothing: `BEGIN` … `COMMIT` or `ROLLBACK`.
- The **I** in ACID, isolation, was left for today: what do others see before you commit?

---

## 📖 The story

The studio has a new rule from the publisher: all department budgets together must stay **under 900 000**.

> **Omar:** Hello, I am Omar, the second accountant. Ingrid and I will look after the budgets together.
>
> **Ingrid:** At the same time, I am afraid. It is the end of the month.
>
> **Priya:** So what does Omar see while you are halfway through a change?
>
> **Hana:** And what do you both see if you press save at the same moment? Show me.

---

## 🧠 Versions, not overwriting

![One row, two versions: each reader sees the one its snapshot allows](mvcc.svg)

PostgreSQL does not overwrite a row. An `UPDATE` writes a **new version** and keeps the old one for whoever still needs it. This is **MVCC**, multi-version concurrency control. Its consequence: **readers do not block writers, and writers do not block readers**.

Which version do you see? That depends on your **snapshot**, and the isolation level decides when the snapshot is taken:

| Level | Snapshot | Non-repeatable read | Phantom | Write skew |
|---|---|---|---|---|
| `READ COMMITTED` *(default)* | a new one for every statement | possible | possible | possible |
| `REPEATABLE READ` | one, taken at the first query | no | no | possible |
| `SERIALIZABLE` | one, plus conflict checking | no | no | no |

A **dirty read** (seeing uncommitted data) never happens in PostgreSQL, even if you ask for `READ UNCOMMITTED`. The SQL standard allows phantoms in `REPEATABLE READ`; PostgreSQL does not produce them.

---

## 🛠️ The steps (one session)

### Step 1 — your level

```sql
-- file: 01_level.sql
-- Day 23 / step 1: which isolation level are you working at?
SHOW transaction_isolation;
```

- The default is `read committed`.

### Step 2 — see a row version

```sql
-- file: 02_row_versions.sql
-- Day 23 / step 2: an UPDATE does not overwrite a row, it writes a new version of it
-- xmin = the transaction that made this version, ctid = where it sits
SELECT xmin, ctid, department_name, budget FROM departments WHERE department_name = 'Finance';

UPDATE departments SET budget = budget WHERE department_name = 'Finance';

SELECT xmin, ctid, department_name, budget FROM departments WHERE department_name = 'Finance';
```

- The update changes **nothing**, yet `xmin` and `ctid` are different afterwards: a new version was written in a new place. Your numbers will not be the same as your friend's.
- Old versions that nobody can see any more are cleaned up later by **VACUUM**.

### Step 3 — the rule

```sql
-- file: 03_the_rule.sql
-- Day 23 / step 3: the rule both accountants watch: all budgets together stay under 900 000
SELECT sum(budget) AS all_budgets,
       900000 - sum(budget) AS room_left
FROM departments;
```

- 870 000.50 is used, **29 999.50** is left.

### Step 4 — a report that sees one moment

```sql
-- file: 04_report_snapshot.sql
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
-- Day 23 / step 4: a report that should see one single moment, and change nothing
SHOW transaction_isolation;
SELECT count(*) AS departments, sum(budget) AS all_budgets FROM departments;
SELECT department_name, budget FROM departments WHERE budget >= 90000 ORDER BY department_name;
COMMIT;
```

- Three queries, one snapshot, and `READ ONLY` guarantees that the report changes nothing.

---

## 👥 Two sessions, step by step

Your browser database has only **one** connection, so these stories were recorded on a real PostgreSQL with two. Press **Next step** and, before you press it, guess the answer.

### A. No dirty reads

<div data-widget="two-sessions">

| Ingrid (session A) | Omar (session B) | What happens |
|---|---|---|
| `BEGIN;` |  | Ingrid opens a transaction. |
| `UPDATE departments`<br>`SET budget = budget + 10000`<br>`WHERE department_name = 'Finance';`<br>→ **UPDATE 1** |  | Ingrid raises Finance. Not committed. |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Finance';`<br>→ **60000.00** | Omar still sees the old value, and does not wait. |
| `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Finance';`<br>→ **70000.00** |  | Ingrid sees their own unfinished change. |
| `ROLLBACK;`<br>→ **ROLLBACK** |  | Ingrid changes their mind. |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Finance';`<br>→ **60000.00** | If Omar had seen 70000, Omar would have read a number that never existed. |

</div>

### B. `READ COMMITTED`: the same question, two answers

<div data-widget="two-sessions">

| Ingrid (session A) | Omar (session B) | What happens |
|---|---|---|
|  | `BEGIN;` | Omar starts. |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Production';`<br>→ **70000.00** | First look at Production. |
|  | `SELECT count(*)`<br>`FROM departments`<br>`WHERE budget >= 90000;`<br>→ **5** | Five departments have at least 90000. |
| `UPDATE departments`<br>`SET budget = 95000`<br>`WHERE department_name = 'Production';`<br>→ **UPDATE 1** |  | Ingrid changes it and it is committed at once (autocommit). |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Production';`<br>→ **95000.00** | Same row, same transaction, a new value: a **non-repeatable read**. |
|  | `SELECT count(*)`<br>`FROM departments`<br>`WHERE budget >= 90000;`<br>→ **6** | Same question, one more row in the answer: a **phantom**. |
|  | `COMMIT;`<br>→ **COMMIT** | Omar finishes. |
| `UPDATE departments`<br>`SET budget = 70000`<br>`WHERE department_name = 'Production';`<br>→ **UPDATE 1** |  | Put the budget back. |

</div>

### C. `REPEATABLE READ`: one snapshot

<div data-widget="two-sessions">

| Ingrid (session A) | Omar (session B) | What happens |
|---|---|---|
|  | `BEGIN ISOLATION LEVEL REPEATABLE READ;` | Omar starts. |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Production';`<br>→ **70000.00** | First look at Production. |
|  | `SELECT count(*)`<br>`FROM departments`<br>`WHERE budget >= 90000;`<br>→ **5** | Five departments have at least 90000. |
| `UPDATE departments`<br>`SET budget = 95000`<br>`WHERE department_name = 'Production';`<br>→ **UPDATE 1** |  | Ingrid changes it and it is committed at once (autocommit). |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Production';`<br>→ **70000.00** | Still the old value. |
|  | `SELECT count(*)`<br>`FROM departments`<br>`WHERE budget >= 90000;`<br>→ **5** | Still five. Omar reads one snapshot. |
|  | `COMMIT;`<br>→ **COMMIT** | Omar finishes. |
|  | `SELECT count(*)`<br>`FROM departments`<br>`WHERE budget >= 90000;`<br>→ **6** | A new transaction sees the new state. |
| `UPDATE departments`<br>`SET budget = 70000`<br>`WHERE department_name = 'Production';`<br>→ **UPDATE 1** |  | Put the budget back. |

</div>

### D. Writing a row that changed under your feet

<div data-widget="two-sessions">

| Ingrid (session A) | Omar (session B) | What happens |
|---|---|---|
|  | `BEGIN ISOLATION LEVEL REPEATABLE READ;` | Omar takes a snapshot. |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Finance';`<br>→ **60000.00** | Omar plans an increase based on this. |
| `UPDATE departments`<br>`SET budget = budget + 5000`<br>`WHERE department_name = 'Finance';`<br>→ **UPDATE 1** |  | Ingrid is faster. |
|  | `UPDATE departments`<br>`SET budget = budget + 1000`<br>`WHERE department_name = 'Finance';`<br>→ **ERROR: could not serialize access due to concurrent update** | Omar’s snapshot is out of date for this row. The database refuses. |
|  | `ROLLBACK;`<br>→ **ROLLBACK** | The only way out. |
|  | `UPDATE departments`<br>`SET budget = budget + 1000`<br>`WHERE department_name = 'Finance';`<br>→ **UPDATE 1** | **Retry**: run the whole transaction again, on fresh data. |
| `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Finance';`<br>→ **66000.00** |  | Both increases are there. |
| `UPDATE departments`<br>`SET budget = 60000`<br>`WHERE department_name = 'Finance';`<br>→ **UPDATE 1** |  | Put the budget back. |

</div>

### E. Write skew: both checked the rule, the rule broke

<div data-widget="two-sessions">

| Ingrid (session A) | Omar (session B) | What happens |
|---|---|---|
| `BEGIN ISOLATION LEVEL REPEATABLE READ;` |  | Ingrid starts. |
|  | `BEGIN ISOLATION LEVEL REPEATABLE READ;` | Omar starts. |
| `SELECT sum(budget)`<br>`FROM departments;`<br>→ **870000.50** |  | Room left: 29 999.50. |
|  | `SELECT sum(budget)`<br>`FROM departments;`<br>→ **870000.50** | Omar sees the same room. |
| `UPDATE departments`<br>`SET budget = budget + 20000`<br>`WHERE department_name = 'Marketing';`<br>→ **UPDATE 1** |  | 20 000 fits. |
|  | `UPDATE departments`<br>`SET budget = budget + 20000`<br>`WHERE department_name = 'QA';`<br>→ **UPDATE 1** | 20 000 fits too, says Omar’s snapshot. A different row, so nobody waits. |
| `COMMIT;`<br>→ **COMMIT** |  | Ingrid saves. |
|  | `COMMIT;`<br>→ **COMMIT** | Omar saves. No error. |
| `SELECT sum(budget)`<br>`FROM departments;`<br>→ **910000.50** |  | **The rule is broken**, although each of them checked it. |
| `UPDATE departments`<br>`SET budget = budget - 20000`<br>`WHERE department_name IN ('Marketing', 'QA');`<br>→ **UPDATE 2** |  | Undo both. |

</div>

- Neither of them changed a row the other one changed. Each decision was right **alone** and wrong **together**. This is called **write skew**.

### F. The same, at `SERIALIZABLE`

<div data-widget="two-sessions">

| Ingrid (session A) | Omar (session B) | What happens |
|---|---|---|
| `BEGIN ISOLATION LEVEL SERIALIZABLE;` |  | Ingrid starts. |
|  | `BEGIN ISOLATION LEVEL SERIALIZABLE;` | Omar starts. |
| `SELECT sum(budget)`<br>`FROM departments;`<br>→ **870000.50** |  | Room left: 29 999.50. |
|  | `SELECT sum(budget)`<br>`FROM departments;`<br>→ **870000.50** | Omar sees the same room. |
| `UPDATE departments`<br>`SET budget = budget + 20000`<br>`WHERE department_name = 'Marketing';`<br>→ **UPDATE 1** |  | 20 000 fits. |
|  | `UPDATE departments`<br>`SET budget = budget + 20000`<br>`WHERE department_name = 'QA';`<br>→ **UPDATE 1** | 20 000 fits too, says Omar’s snapshot. A different row, so nobody waits. |
| `COMMIT;`<br>→ **COMMIT** |  | Ingrid saves. |
|  | `COMMIT;`<br>→ **ERROR: could not serialize access due to read/write dependencies among transactions** | PostgreSQL noticed that the two cannot be put in any order. |
|  | `BEGIN ISOLATION LEVEL SERIALIZABLE;` | Omar retries. |
|  | `SELECT sum(budget)`<br>`FROM departments;`<br>→ **890000.50** | Now the room is only 9 999.50: 20 000 no longer fits. |
|  | `ROLLBACK;`<br>→ **ROLLBACK** | Omar asks Ingrid first. |
| `UPDATE departments`<br>`SET budget = budget - 20000`<br>`WHERE department_name = 'Marketing';`<br>→ **UPDATE 1** |  | Put the budget back. |

</div>

- `SERIALIZABLE` promises: the result is as if the transactions had run **one after another**. When that is impossible, one of them gets an error and must **retry**. A program that uses this level needs the retry loop; without it the level is only half used.

---

## 🚫 Two statements that fail *(on purpose)*

Changing the level too late:

```sql
BEGIN;
SELECT 1;
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
ROLLBACK;
```

- *SET TRANSACTION ISOLATION LEVEL must be called before any query*. The snapshot may already exist.

Writing in a read-only transaction:

```sql
BEGIN READ ONLY;
UPDATE departments SET budget = 0;
COMMIT;
```

- *cannot execute UPDATE in a read-only transaction*.

---

## 🔍 Something is missing — on purpose

`SERIALIZABLE` catches the conflict and says "try again". But what if 200 new people must be hired while Ingrid and Omar both edit the salary budget? Retrying all day is no plan. Sometimes we want the second person to **wait**. That is **Day 24**: locks, and what happens when two people wait for each other.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. Ingrid updates a row and has not committed. What happens when Omar reads it?</summary>

Omar reads the last committed version, immediately.
</details>

<details>
<summary>2. In <code>READ COMMITTED</code>, you run the same <code>SELECT</code> twice in one transaction. Can the answers differ?</summary>

Yes. Each statement takes its own snapshot, so it sees what was committed in between.
</details>

<details>
<summary>3. What is write skew?</summary>

Two transactions read the same data, then each changes a different row based on it, and together they break a rule that each of them checked.
</details>

<details>
<summary>4. What should a program do after "could not serialize access"?</summary>

Roll back and run the whole transaction again, including the reads.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Priya:** Write down what can happen at which level, so nobody has to remember it at month end.

1. Create a table `isolation_answers` with the columns `problem`, `in_read_committed`, `in_repeatable_read`, `in_serializable`. The last three are `boolean`: can the problem happen **in PostgreSQL** at that level?
2. Add four rows with these exact names: `dirty read`, `non-repeatable read`, `phantom read`, `write skew`.

<details>
<summary>Hints</summary>

1. `CREATE TABLE isolation_answers (problem text PRIMARY KEY, …);` then one `INSERT` with four rows.
2. The table under "Versions, not overwriting" has most of it. The paragraph below the table has the rest.
</details>

<div data-widget="checks">

*On the website, **Check my work** shows which of these tasks are done.*

</div>

---

<details>
<summary>💻 Run it on your computer (optional)</summary>

The website runs a real PostgreSQL inside your browser, so you need nothing installed.
If you want your own server and have never used Docker, start with [Appendix A](../../appendix/a-docker/README.md). To play the two-session stories, open **two terminals** and start `psql` in both:

```bash
docker exec -it company-postgres psql -U company_user -d company_db
```

One terminal is Ingrid, the other is Omar. Type the statements in the order of the tables. (Run Days 1 to 22 first.)
</details>

---

**Vocabulary:** isolation level · snapshot · MVCC · row version · dirty read · non-repeatable read · phantom · write skew · serialization failure · retry

**Next:** Day 24 — lost updates, locks and deadlock: when waiting is the right answer.
