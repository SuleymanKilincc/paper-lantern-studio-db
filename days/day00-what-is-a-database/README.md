# Day 0 — What is a database?

> 🇹🇷 [Bu dersin Türkçesi](README.tr.md)

**Today:** no code. Before we build anything, here is where we are going and why the journey is worth it.

---

## 📖 It starts with an idea

> **Marek:** We're really doing it — our own studio. Small, cozy games.
>
> **Hana:** We'll have people, art, money, players… How do we keep track of all of it?
>
> **Emre:** With a database. If we learn it properly from day one, it will grow with us.

These three are the founders of Paper Lantern Studio: **Emre** (programmer), **Marek** (game designer) and **Hana** (artist). You will meet them — and everyone they hire — in every lesson.

---

## 🏮 What is this course?

In 30 days you will grow the database of **Paper Lantern Studio**, a small game studio that is founded on Day 1 and ends up shipping a game played by millions.
Every new need at the studio brings a new database idea: hiring people brings relationships, a messy spreadsheet brings normalisation, two accountants touching the same budget bring transactions, a game launch brings indexes.

You learn **PostgreSQL**, one of the most widely used databases in the world. More importantly, you learn **why databases are designed the way they are**: why this table is split in two, which mistake this rule prevents, what this index costs.

Every day follows the same rhythm:

| Step | What happens |
|------|--------------|
| 📖 Story | Something happens at the studio |
| 🧠 Idea | The concept that solves it, with an everyday analogy |
| 🛠️ SQL | Only as much code as the idea needs — you run it in this page |
| 💭 Why? | Two or three short questions; answer each in one sentence |
| 🧩 Challenge | Optional practice for anyone who wants to write code |

---

## 🎯 Where you will be after 30 days

You will be able to:

- turn a description of a business into **tables** and draw its **ER diagram**,
- spot a badly designed table and **normalise** it,
- read and write queries with **JOIN, GROUP BY, subqueries, CTEs and window functions**,
- explain how **transactions and locks** keep money from disappearing,
- find a slow query with **EXPLAIN** and speed it up with the right **index**,
- protect data with **constraints, views, roles and triggers**,
- choose consciously between a **relational** database and a **NoSQL** store.

That is roughly the level of a university databases course plus what a junior backend interview expects.

---

## 🧠 Data, information, knowledge, wisdom

The number `42` on its own means nothing. Is it an age? A price? A level?

<div data-widget="dikw">

| Step | Example from the studio | What was added |
|------|-------------------------|----------------|
| **Data** | `42` · `Ayşe` · `2026-11-02` | raw facts |
| **Information** | *Ayşe reached level 42 on 2 November.* | context: what each value means |
| **Knowledge** | *Most players stop playing around level 40.* | patterns across many pieces of information |
| **Wisdom** | *Let's make level 40 a little easier.* | a decision based on the knowledge |

</div>

A database's job is the first step, done well: keep every piece of data **together with its meaning** (which player, which level, which date) so that it can always become information.
The higher steps — reports, statistics, decisions — are built on top of that, and they are only as good as the data underneath.

---

## 🤔 Why do people need databases?

A notebook or a spreadsheet works for one person and a short list. Problems start when the data grows and many people use it at the same time:

| Problem | Notebook / spreadsheet | Database |
|---------|------------------------|----------|
| Two people edit the same thing at once | Last save wins, someone's work is lost | Changes are coordinated safely |
| Bad data ("next Tuesday" typed into a date) | Accepted silently | Rejected by rules you define |
| The same fact written in many places | Copies drift apart | Stored once, referenced everywhere |
| Millions of rows | Slow, or it crashes | Built for it, with fast lookups |
| Who may see salaries? | Whole file or nothing | Fine-grained permissions |
| The computer dies mid-save | The file may be corrupted | Changes are all-or-nothing and recoverable |

Each row of this table is a lesson later in the course.

<div data-widget="excel-vs-db">

**Try it on the website:** Emre and Marek each add one programmer to the same spreadsheet cell. In the spreadsheet the last save overwrites the other's, so one hire disappears. In a database both hires are kept.

</div>

**Three words we will use all the time:**

- **Database:** an organised collection of related data, stored so it can be found, changed and shared safely.
- **DBMS** (Database Management System): the software that keeps the database and answers questions about it. Ours is **PostgreSQL**. Think of a librarian: you never walk into the storage room yourself, you ask the librarian, who keeps the shelves in order and stops two people from taking the same book.
- **SQL** (Structured Query Language): the language we use to ask the librarian.

---

## 🌍 Where are databases used?

Almost everywhere something must be **remembered correctly**:

<div data-widget="sectors">

- **Banks:** every account and every transfer. Losing a single row is not acceptable.
- **Hospitals:** patients, appointments, prescriptions.
- **Online shops:** products, stock, orders, payments.
- **Your phone:** contacts and messages live in a small database on the phone itself.

</div>

**A game studio** usually has not one database but several, each chosen for its job (general industry practice):

| Part of the studio | What is stored | Typical kind of system | In this course |
|--------------------|----------------|------------------------|----------------|
| People & money | employees, departments, salaries, budgets | relational database | Weeks 1–2 |
| Production | projects, tasks, bug reports | relational database | Weeks 2–3 |
| Players & shop | accounts, purchases | relational database — money needs strict guarantees | Week 4 |
| Telemetry | every match, click and crash, millions per day | analytics systems built for huge volumes | Week 4 |
| Save files, leaderboards, caches | flexible documents, fast counters | document and key-value stores | Week 4 |

---

## 📜 A very short history

Each kind of database was invented to fix the problems of the one before it:

<div data-widget="timeline">

1. **Files (1950s–60s).** Every program kept its own files in its own format. Sharing data meant copying it, and the copies drifted apart.
2. **Hierarchical and network databases (1960s–70s).** Data was shared, but stored as fixed trees or webs of pointers. To ask a new question you had to know — and program — the exact path through the data.
3. **Relational databases (1970 →).** Edgar F. Codd at IBM proposed storing everything in simple **tables** and asking questions by *what* you want, not *how* to find it. SQL grew out of this idea, and so did PostgreSQL, which started as a university research project in 1986. Most business data still lives in relational databases today.
4. **NoSQL (2000s →).** Web companies with enormous traffic traded some of the relational guarantees for scale and flexibility: document stores, key-value stores and more. Today most companies use both, each where it fits.

</div>

---

## 🗺️ The map

<div data-widget="course-map">

| Week | Theme | At the studio |
|-----:|-------|---------------|
| 0 | The big picture | The studio is still an idea |
| 1 | Foundations | Founding, departments, the first employees |
| 2 | Design | The first games; a messy spreadsheet to clean up |
| 3 | Asking questions | Managers, reports, a hierarchy from the CEO to the interns |
| 4 | The real world | Budgets and money, the game launches, millions of players, the database moves to a new server |

</div>

Each week ends with a 🔥 **studio crisis**: a bigger challenge that uses everything from that week.
The full plan is in the [roadmap](../../ROADMAP.md).

---

## 🧭 How to study

- **Everything runs in your browser.** On the website every SQL block has a **Run** button and talks to a real PostgreSQL inside the page. Nothing to install.
- **Run the steps in order.** Each step builds on the one before. If you get lost, **Reset** puts the database back to the start of the day.
- **Answer the "why?" questions before checking the answer.** One sentence is enough. This is where the learning happens.
- **Errors are welcome.** Break things on purpose and read the message; PostgreSQL usually says exactly what went wrong.
- **Your own server is optional.** If you want PostgreSQL on your own computer, [Appendix A](../../appendix/a-docker/README.md) explains Docker step by step.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. A cell in a spreadsheet says <code>2026-11-02</code>. Is that data or information? What would make it information?</summary>

On its own it is data. It becomes information with context: *whose* date it is and *what* happened on it — "Ayşe reached level 42 on 2026-11-02".
</details>

<details>
<summary>2. Which of the six spreadsheet problems would hurt a game studio with a million players most? Why?</summary>

There is no single right answer. Good candidates: two people (or two servers) changing the same purchase at once, or a crash in the middle of a payment. Both lose real money — which is exactly why Week 4 is about transactions.
</details>

</div>

---

**Next:** Day 1 — your first table. The founders write the departments on a whiteboard, and we turn the whiteboard into a table.
