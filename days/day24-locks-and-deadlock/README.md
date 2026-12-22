# Day 24 — Lost updates, locks and deadlock: when waiting is the answer

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** how two correct-looking transactions **lose** an update, how to stop it with a one-statement `UPDATE` or `SELECT … FOR UPDATE`, what a **deadlock** is and the simple habit that prevents most of them.

**Code today:** five single-session steps, five recorded two-session stories and two errors on purpose.

---

## 🔁 Remember Days 21 and 23

- Day 21: a join drops rows silently, so count after every import.
- Day 23: MVCC lets readers and writers work side by side, and `SERIALIZABLE` answers a conflict with "try again".

---

## 📖 The story

**Hiring wave 4.** The launch is close and the publisher pays for 200 more people: testers, programmers, artists. While HR types, the accountants set each department's monthly salary limit.

> **Marek:** Two hundred people! Import them today.
>
> **Priya:** And count them.
>
> **Ingrid:** I am raising the QA limit by 5 000.
>
> **Omar:** And I am raising it by 3 000, for the new testers.
>
> **Emre:** Then the limit must end up 8 000 higher. Let us make sure it does.

---

## 🧠 Locks

A transaction that changes a row **locks** it until `COMMIT` or `ROLLBACK`. Another transaction that wants to change the same row **waits**. Plain `SELECT`s do not wait.

Waiting is good. But if two transactions wait **for each other**, nobody moves:

![Ingrid holds the QA row and waits for Programming; Omar holds Programming and waits for QA](deadlock.svg)

That circle is a **deadlock**.

---

## 🛠️ The steps (one session)

### Step 1 — 200 new people

```sql
-- file: 01_hiring_wave.sql
-- Day 24 / step 1: hiring wave 4: 200 people, built from 20 first names x 10 roles
WITH first_names AS (
    SELECT name, (n - 1)::integer AS f
    FROM unnest(ARRAY['Ada', 'Bora', 'Cem', 'Dario', 'Ewa', 'Finn', 'Gia', 'Hugo', 'Ines', 'Jonas',
                      'Kira', 'Liam', 'Maja', 'Nico', 'Olga', 'Pavel', 'Rana', 'Sami', 'Timo', 'Uma'])
         WITH ORDINALITY AS t(name, n)
),
roles (l, last_name, department_name, job_title, manager_name, base_salary) AS (
    VALUES (0, 'Akin',    'QA',          'QA Tester',            'Priya Raman',    2200),
           (1, 'Berg',    'QA',          'QA Tester',            'Priya Raman',    2200),
           (2, 'Costa',   'QA',          'QA Tester',            'Priya Raman',    2200),
           (3, 'Dubois',  'Programming', 'Programmer',           'Mateus Silva',   2900),
           (4, 'Eriksen', 'Programming', 'Programmer',           'Mateus Silva',   2900),
           (5, 'Fischer', 'Art',         'Artist',               'Hana Kim',       2800),
           (6, 'Gomez',   'Art',         'Artist',               'Hana Kim',       2800),
           (7, 'Haas',    'Game Design', 'Game Designer',        'Kenji Watanabe', 3100),
           (8, 'Ito',     'Audio',       'Sound Designer',       'Lucas Moreau',   2700),
           (9, 'Jansen',  'Marketing',   'Marketing Specialist', 'Nadia Rossi',    2700)
)
INSERT INTO employees (full_name, hired_on, department_id, job_id, manager_id, salary, work_email)
SELECT fn.name || ' ' || r.last_name,
       DATE '2027-04-05' + (fn.f % 4) * 7,
       d.department_id, j.job_id, m.employee_id,
       r.base_salary + (fn.f % 5) * 100,
       lower(fn.name || '.' || r.last_name) || '@paperlantern.example'
FROM first_names AS fn
CROSS JOIN roles AS r
JOIN departments AS d ON d.department_name = r.department_name
JOIN jobs        AS j ON j.job_title       = r.job_title
JOIN employees   AS m ON m.full_name       = r.manager_name
ORDER BY fn.f, r.l;

-- 23 before + 200 = 223
SELECT count(*) AS people FROM employees;
```

- 20 first names × 10 roles = 200 rows: `CROSS JOIN` pairs every name with every role, and `unnest … WITH ORDINALITY` numbers the names.
- 23 + 200 = **223**. If a manager's name were misspelled, the inner join would silently drop 20 people.

### Step 2 — the salary limits

```sql
-- file: 02_salary_budget.sql
-- Day 24 / step 2: a monthly salary limit for each department: the sum today, rounded up, plus 10 000
CREATE TABLE salary_budget (
    department_id integer PRIMARY KEY REFERENCES departments (department_id),
    monthly_limit numeric(12,2) NOT NULL CONSTRAINT limit_not_negative CHECK (monthly_limit >= 0)
);

INSERT INTO salary_budget (department_id, monthly_limit)
SELECT department_id, ceil(sum(salary) / 1000) * 1000 + 10000
FROM employees
GROUP BY department_id;

SELECT b.department_id, d.department_name,
       sum(e.salary) AS salaries, b.monthly_limit, b.monthly_limit - sum(e.salary) AS room
FROM salary_budget AS b
JOIN departments AS d ON d.department_id = b.department_id
JOIN employees   AS e ON e.department_id = b.department_id
GROUP BY b.department_id, d.department_name
ORDER BY b.department_id;
```

- The key of `salary_budget` is also a foreign key: one row per department.
- QA: 156 900 of 167 000 used.

### Step 3 — let the database calculate

```sql
-- file: 03_atomic_update.sql
-- Day 24 / step 3: let the database do the arithmetic: read and write in one statement
UPDATE salary_budget SET monthly_limit = monthly_limit + 5000 WHERE department_id = 6;  -- QA, Ingrid
UPDATE salary_budget SET monthly_limit = monthly_limit + 3000 WHERE department_id = 6;  -- QA, Omar

SELECT department_id, monthly_limit FROM salary_budget WHERE department_id = 6;
```

- `SET monthly_limit = monthly_limit + 5000` reads and writes in **one** statement. Ingrid's and Omar's raises add up: 175 000.

### Step 4 — `SELECT … FOR UPDATE`

```sql
-- file: 04_for_update.sql
BEGIN;
-- Day 24 / step 4: when you must read first and decide, lock the row while you think
SELECT monthly_limit FROM salary_budget WHERE department_id = 2 FOR UPDATE;

UPDATE salary_budget SET monthly_limit = monthly_limit + 2000 WHERE department_id = 2;
COMMIT;

SELECT department_id, monthly_limit FROM salary_budget WHERE department_id = 2;
```

- Sometimes a program must read, **think** and then write. `FOR UPDATE` locks the row already at the read.

### Step 5 — lock in order

```sql
-- file: 05_lock_order.sql
BEGIN;
-- Day 24 / step 5: touching two rows? lock them first, always in the same order
SELECT department_id, monthly_limit
FROM salary_budget
WHERE department_id IN (2, 6)
ORDER BY department_id
FOR UPDATE;

UPDATE salary_budget SET monthly_limit = monthly_limit - 1000 WHERE department_id = 2;
UPDATE salary_budget SET monthly_limit = monthly_limit + 1000 WHERE department_id = 6;
COMMIT;

SELECT department_id, monthly_limit FROM salary_budget WHERE department_id IN (2, 6) ORDER BY department_id;
```

- The transfer touches two rows. Both are locked first, in `department_id` order.

---

## 👥 Two sessions, step by step

Recorded on a real PostgreSQL with two connections. Department 6 is QA, department 2 is Programming. Guess each answer before you press.

### A. The lost update

<div data-widget="two-sessions">

| Ingrid (session A) | Omar (session B) | What happens |
|---|---|---|
| `BEGIN;` |  | Ingrid starts. |
|  | `BEGIN;` | Omar starts. |
| `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6;`<br>→ **176000.00** |  | Ingrid reads the QA limit. |
|  | `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6;`<br>→ **176000.00** | So does Omar. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 181000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | 176 000 + 5 000, computed by Ingrid. The row is now locked. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit = 179000`<br>`WHERE department_id = 6;`<br>→ **waits…** | 176 000 + 3 000, computed by Omar. Omar has to wait for the lock. |
| `COMMIT;`<br>→ **COMMIT** |  | The lock is released. Omar’s update runs at once (UPDATE 1). |
|  | `COMMIT;`<br>→ **COMMIT** | Omar saves too. |
| `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6;`<br>→ **179000.00** |  | **Ingrid’s 5 000 is gone.** No error, no warning. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 176000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Put the limit back. |

</div>

- Both read, both computed in their own head, both wrote. The second write was computed from a number that was already old.

### B. One statement: nothing is lost

<div data-widget="two-sessions">

| Ingrid (session A) | Omar (session B) | What happens |
|---|---|---|
| `BEGIN;` |  | Ingrid starts. |
| `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit + 5000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | The database reads and writes in one statement. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit + 3000`<br>`WHERE department_id = 6;`<br>→ **waits…** | Omar waits for the same row. |
| `COMMIT;`<br>→ **COMMIT** |  | Omar’s update now runs **on the new value**. |
| `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6;`<br>→ **184000.00** |  | 176 000 + 5 000 + 3 000. Nothing was lost. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 176000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Put the limit back. |

</div>

### C. `FOR UPDATE`: take your turn

<div data-widget="two-sessions">

| Ingrid (session A) | Omar (session B) | What happens |
|---|---|---|
| `BEGIN;` |  | Ingrid starts. |
| `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6 FOR UPDATE;`<br>→ **176000.00** |  | Read **and lock**: “I am going to change this.” |
|  | `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6;`<br>→ **176000.00** | A plain read is not blocked (MVCC). |
|  | `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6 FOR UPDATE NOWAIT;`<br>→ **ERROR: could not obtain lock on row in relation "salary_budget"** | With `NOWAIT` Omar gets an error instead of waiting. |
|  | `BEGIN;` | Omar starts a transaction. |
|  | `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6 FOR UPDATE;`<br>→ **waits…** | Without `NOWAIT`, Omar queues. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 181000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Ingrid decides and writes. |
| `COMMIT;`<br>→ **COMMIT** |  | Omar’s `SELECT` now returns **181000.00**, the fresh value. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit = 184000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** | Omar computes from the right number. |
|  | `COMMIT;`<br>→ **COMMIT** | Both raises are kept. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 176000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Put the limit back. |

</div>

### D. Deadlock

<div data-widget="two-sessions">

| Ingrid (session A) | Omar (session B) | What happens |
|---|---|---|
| `BEGIN;` |  | Ingrid will move 1 000 from QA (6) to Programming (2). |
|  | `BEGIN;` | Omar will move 1 000 the other way. |
| `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit - 1000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Ingrid locks QA. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit - 1000`<br>`WHERE department_id = 2;`<br>→ **UPDATE 1** | Omar locks Programming. |
| `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit + 1000`<br>`WHERE department_id = 2;`<br>→ **waits…** |  | Ingrid wants Programming. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit + 1000`<br>`WHERE department_id = 6;`<br>→ **ERROR: deadlock detected** | Omar wants QA: a circle. After about a second PostgreSQL cancels one of them; here Omar. Ingrid’s update goes through. |
| `COMMIT;`<br>→ **COMMIT** |  | Ingrid’s transfer is complete. |
|  | `COMMIT;`<br>→ **ROLLBACK** | Omar’s whole transaction is gone. Omar must run it again. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 176000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Put QA back. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 149000`<br>`WHERE department_id = 2;`<br>→ **UPDATE 1** |  | Put Programming back. |

</div>

- A program that gets *deadlock detected* must retry the transaction, just like a serialization failure.

### E. The same order for everyone: no circle

<div data-widget="two-sessions">

| Ingrid (session A) | Omar (session B) | What happens |
|---|---|---|
| `BEGIN;` |  | Same two transfers. |
|  | `BEGIN;` | But both promise: **department 2 first, then 6**. |
| `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit + 1000`<br>`WHERE department_id = 2;`<br>→ **UPDATE 1** |  | Ingrid locks 2. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit - 1000`<br>`WHERE department_id = 2;`<br>→ **waits…** | Omar waits at the door, holding nothing. |
| `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit - 1000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Nobody holds 6, so Ingrid continues. |
| `COMMIT;`<br>→ **COMMIT** |  | Omar’s first update runs now. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit + 1000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** | No circle is possible. |
|  | `COMMIT;`<br>→ **COMMIT** | Both transfers happened. |
| `SELECT department_id, monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id IN (2, 6)`<br>`ORDER BY department_id;`<br>→ **2: 149000.00<br>6: 176000.00** |  | One moved 1 000 each way, so the numbers are back. |

</div>

- **Rule of thumb:** when a transaction touches several rows, lock them in the same order everywhere (for example by id), and keep transactions short.

---

## 🚫 Two statements that fail *(on purpose)*

Locking a summary:

```sql
SELECT count(*) FROM salary_budget FOR UPDATE;
```

- *FOR UPDATE is not allowed with aggregate functions*. A lock belongs to rows, and a count is not a row of the table.

Going below zero:

```sql
UPDATE salary_budget SET monthly_limit = monthly_limit - 999999 WHERE department_id = 1;
```

- *violates check constraint "limit_not_negative"*. Locks protect against other people; constraints protect against wrong values. You need both.

---

## 🔍 Something is missing — on purpose

The studio has 223 people and the game is about to launch. After the launch the database will not hold hundreds of rows but **millions** of play sessions. "Show me the sessions of player 4242" must not read all of them. That is **Day 25**: indexes.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. Both accountants read 176 000, and each writes their own total. What is lost?</summary>

The first write: the second one was computed from the old value and overwrites it.
</details>

<details>
<summary>2. What does <code>SELECT … FOR UPDATE</code> block?</summary>

Other transactions that want to lock or change the same rows. Plain reads still work.
</details>

<details>
<summary>3. Two transactions lock the same two rows in opposite order. What can happen?</summary>

A deadlock. PostgreSQL detects it and cancels one of them.
</details>

<details>
<summary>4. How do you prevent most deadlocks?</summary>

Lock rows in the same order everywhere and keep transactions short.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Ingrid:** Art has more room than it needs. Move 4 000 of its limit to Audio, safely. And the launch party has 10 seats; make sure nobody can overbook them.

Run all the steps first, then:

1. In one transaction, lock the Art (7) and Audio (1) rows **in id order**, then move 4 000 from Art to Audio.
2. Create a table `launch_seats` with `pool_name` (primary key) and `seats_left` (not negative), with one row: `launch`, 10.
3. Book 3 seats with **one** `UPDATE` that changes nothing when fewer than 3 are left. Then try to book 20 the same way and check that nothing changed.

<details>
<summary>Hints</summary>

1. `SELECT … WHERE department_id IN (1, 7) ORDER BY department_id FOR UPDATE;`
2. `CHECK (seats_left >= 0)`.
3. Put the condition into the `WHERE`: `… WHERE pool_name = 'launch' AND seats_left >= 3`.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day24-locks-and-deadlock/01_hiring_wave.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day24-locks-and-deadlock/01_hiring_wave.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `05_…`. (Run Days 1 to 23 first.) For the two-session stories, open two terminals with `docker exec -it company-postgres psql -U company_user -d company_db`.
</details>

---

**Vocabulary:** lost update · row lock · `FOR UPDATE` · `NOWAIT` · deadlock · lock order · atomic update

**Next:** Day 25 — indexes: finding one row among millions.
