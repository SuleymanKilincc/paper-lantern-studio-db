# Day 8 — The ER model

> 🇹🇷 [Türkçe sürüm](README.tr.md)

**Today you will learn:** to describe a business as **entities**, **attributes**, **relationships** and **cardinality**, and to draw it before you build it.

**Code today:** four queries that only read, and one error on purpose. Nothing in the database changes.

---

## 🔁 Remember Week 1

- A **table** holds one kind of thing; its **primary key** names each row.
- A **foreign key** points at a row in another table.
- We built first and repaired afterwards (job titles had to move into their own table). This week we think first.

---

## 📖 The story

> **Marek:** Big news: we start two games in January! I'll just add a `game` column to `employees`. Done by tomorrow.
>
> **Hana:** Which game goes in my column? I'm drawing for both.
>
> **Marek:** …`game2`?
>
> **Emre:** Last week we built first and fixed later. This time let's draw it first. Moving a line on paper costs nothing.
>
> **Hana:** Can we start with the studio we already have? I want to *see* it.

---

## 🧱 Four words

The **entity–relationship (ER) model** is a drawing of what a business keeps records about, made before thinking about tables or SQL. It is the floor plan you draw before building the house: moving a wall on paper is free, moving it later is not.

| Word | The question it answers | In a sentence it is… | In our studio | Later becomes |
|------|-------------------------|----------------------|---------------|---------------|
| **Entity** | What things do we keep records about? | a noun | Employee, Department, Job | a table |
| **Attribute** | What do we know about each one? | a property | `full_name`, `floor` | a column |
| **Relationship** | How are they connected? | a verb | works in, has | a foreign key (or a table) |
| **Cardinality** | How many go with how many? | "one", "many" | one department, many employees | rules on that key |

*Employee* is the entity: the kind of thing. Hana is one **instance** of it: a row.

**Entity or attribute?** Ask whether it has facts of its own. A floor is just a number, so it is an attribute. A department has a floor and a budget, so it is an entity. A job title looked like an attribute until Day 6 showed it needs a row of its own.

---

## ✏️ Hana's drawing

![ER drawing in Chen notation: Employee works in Department and has a Job](er-chen.svg)

- **Rectangle** = entity. **Oval** = attribute. **Underlined** attribute = the key.
- **Diamond** = relationship. **1** and **N** on the lines = cardinality (N means "many").
- Look at Employee: there is **no `department_id` oval**. The line to Department already says where someone works. The extra column appears only when the drawing becomes tables (**Day 10**).

---

## 🔢 Cardinality: ask two questions

Take two entities and ask in **both directions**: *can one of these go with many of those?* The two answers decide everything.

<div data-widget="cardinality">

| Pair | First side can have many? | Second side can have many? | Type |
|------|---------------------------|----------------------------|------|
| Department – Employee | yes (many employees) | no (one department each) | **1:N** |
| Job – Employee | yes (many people share it) | no (one job each) | **1:N** |
| Employee – Parking space | no | no | **1:1** |
| Employee – Game | yes (several games) | yes (a whole team) | **M:N** |

</div>

**Must or may?** Then ask about the smallest number. Every employee **must** have a department (that is the `NOT NULL`). A department **may** have nobody: Marketing has no one yet. This is called **participation**.

---

## 🐦 The same drawing, "crow's foot" style

![The same model in crow's foot notation](er-crowsfoot.svg)

Stand at one box and read the symbol at the **far** end of the line:

- One Department has **zero or many** Employees.
- One Employee works in **exactly one** Department.

Both drawings say the same thing. The first style (Chen) is good for thinking on paper and common in courses; crow's foot is compact and common in design tools.

---

## 🛠️ Ask the database

Your database already contains a version of this drawing. Let's ask it.

### Step 1 — the entities

```sql
-- file: 01_find_entities.sql
-- Day 8 / step 1: which things do we keep records about?
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

- `information_schema` is a set of built-in views that describe the database itself: data about data, called **metadata**.
- Three tables, three rectangles.

### Step 2 — the attributes

```sql
-- file: 02_find_attributes.sql
-- Day 8 / step 2: which facts do we keep about each thing?
SELECT table_name, column_name, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;
```

- `is_nullable = NO` means "must be known", `YES` means "may be empty".
- `department_id` and `job_id` show up under `employees`. They are not new facts about a person: they are the two relationships, written as columns.

### Step 3 — the relationships

```sql
-- file: 03_find_relationships.sql
-- Day 8 / step 3: which things are connected? Every foreign key is one relationship.
SELECT conrelid::regclass::text   AS from_table,
       confrelid::regclass::text  AS to_table,
       pg_get_constraintdef(oid)  AS rule
FROM pg_constraint
WHERE contype = 'f'
ORDER BY from_table, to_table;
```

- `pg_constraint` is PostgreSQL's own list of rules; `contype = 'f'` keeps the foreign keys.
- Two rows, two diamonds. The diagram in the database panel is drawn from exactly this list. It shows **tables**, one level below Hana's drawing.

### Step 4 — how many, really?

```sql
-- file: 04_count_per_department.sql
-- Day 8 / step 4: how many employees does each department have?
SELECT d.department_name, count(e.employee_id) AS people
FROM departments AS d
LEFT JOIN employees AS e ON e.department_id = d.department_id
GROUP BY d.department_id, d.department_name
ORDER BY people DESC, d.department_name;
```

- Some departments have three people, some one, Marketing none. That is what "zero or many" looks like in real rows.

> **Marek:** Game Design has exactly one person. So for Game Design it's one-to-one!
>
> **Emre:** Today. Hire a second designer tomorrow and nothing breaks. Cardinality is what the studio **allows**, not what happens to be in the table.

Data can **disprove** a rule, never prove it. The rules come from the people who run the business, so ask them.

### Marek tries a shortcut *(fails on purpose)*

```sql
UPDATE employees SET department_id = '2,7' WHERE full_name = 'Hana Kim';
```

- One column holds one number, so one person points at **at most one** department. For departments that is exactly the rule we want.
- For games, where one person really can be on several, this shape cannot work.

---

## 🧾 From a story to a drawing

1. Underline the **nouns**: candidate entities.
2. Collect the facts about each one: **attributes**. A noun with no facts of its own is probably just an attribute.
3. Find the **verbs** between entities: **relationships**.
4. For each relationship ask the **two questions**, then "must or may?".
5. Give every entity a **key**.
6. Read the drawing back as sentences to someone who knows the business. If a sentence sounds wrong, the drawing is wrong.

---

## 🔍 Something is missing — on purpose

Marek's games are not in the drawing yet. Employee – Game is **yes / yes**: many to many. A single foreign key cannot hold that, in either table. **Day 9** shows what can.

---

## 💭 Think about it

<div data-widget="quiz">

<details>
<summary>1. "Players write reviews about games." Which word is a relationship?</summary>

**write**. Nouns are candidate entities; the verb that connects them is the relationship. A review has text and a date of its own, so it will likely become an entity too.
</details>

<details>
<summary>2. Game Design has one employee today. Is Department – Employee therefore one-to-one there?</summary>

No. Cardinality is what the rules allow, not what the table happens to hold today.
</details>

<details>
<summary>3. Why is there no <code>department_id</code> oval on Employee?</summary>

The relationship line already says it. The foreign key is one way of storing that line, decided one step later.
</details>

</div>

---

## 🧩 Challenge (optional, for coders)

> **Hana:** We lend laptops to people. Each one has a serial number and a model. A laptop is with at most one person at a time, and some just sit in the cupboard. One person can borrow several.

1. On paper: draw the entity, its attributes and the relationship. Answer the two questions, then "must or may?" for each side.
2. Build it: a table `laptops` with `laptop_id` (identity primary key), `serial_number` (required, unique), `model` (required) and `employee_id` (points at `employees`, may be empty).
3. Add two laptops: one lent to Hana Kim, one in the cupboard. Watch the diagram in the database panel.
4. Think: why must `employee_id` **not** be `NOT NULL`?

<details>
<summary>Hints</summary>

1. One employee, many laptops (1:N). A laptop **may** have no employee; an employee may have no laptop.
2. ```
   CREATE TABLE laptops (
       laptop_id      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
       serial_number  VARCHAR(30) NOT NULL UNIQUE,
       model          VARCHAR(50) NOT NULL,
       employee_id    INTEGER REFERENCES employees (employee_id)
   );
   ```
3. ```
   INSERT INTO laptops (serial_number, model, employee_id)
   VALUES ('PL-001', 'ThinkPad T14',
           (SELECT employee_id FROM employees WHERE full_name = 'Hana Kim'));

   INSERT INTO laptops (serial_number, model) VALUES ('PL-002', 'MacBook Air');
   ```
4. A laptop in the cupboard is with nobody. `NOT NULL` would make that impossible to record.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day08-er-model/01_find_entities.sql
```

PowerShell (it has no `<`, so the file is piped in):

```powershell
Get-Content days/day08-er-model/01_find_entities.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Repeat for `02_…` to `04_…`. (Run Days 1 to 7 first.)
</details>

---

**Vocabulary:** entity · instance · attribute · relationship · cardinality · participation · Chen notation · crow's foot · metadata

**Next:** Day 9 — one-to-one and many-to-many, and the studio's first two games.
