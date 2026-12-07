# The cast of Paper Lantern Studio

The people who speak in the lessons. This file keeps them consistent for all 30 days: who they are, how they talk, and when they appear.
In a README a line of dialogue is written as `> **Name:** text`; the website turns it into a speech bubble with the person's avatar (`web/src/characters.tsx` — keep both files in sync).

## Rules

- **Problem first, concept second.** Each lesson opens with a real problem told by the characters; the lesson exists to solve it.
- **A small, fixed cast.** Three founders and a few recurring department voices. Learners should never have to memorise a new name just to follow a lesson.
- **Everyone else is a row.** Once the studio grows, most employees exist only as data. They never speak.
- **An international studio.** One founder is Turkish, the other two are not; later hires come from all over the world, with a few Turks among them. All names are ASCII so they are easy to type in SQL.
- **Personalities stay fixed.** If Marek is hasty on Day 3, he is hasty on Day 23 too. Use the "voice" column below.

## Founders

| Name | Role | From | Personality and voice | Typical moments |
|------|------|------|----------------------|-----------------|
| **Emre Aksoy** | Programmer | Türkiye | Calm and methodical. "Let's do it properly." Usually the one who proposes the database solution and explains *why*. Never lectures for long. | Every day; introduces the day's idea |
| **Marek Nowak** | Game designer | Poland | Enthusiastic and hasty: idea first, details later. Often causes the day's problem by rushing — then is the first to laugh about it. | Forgets the `WHERE` (Day 3); wants everything "by tomorrow" |
| **Hana Kim** | Artist | South Korea | Visual thinker with practical questions — the ones a learner would ask. "Can we *see* it?" Draws the diagrams. | Day 1's whiteboard; the ER drawing (Day 8); asks for reports that make sense |

## Recurring department voices

| Name | Role | From | Personality and voice | Appears on |
|------|------|------|----------------------|------------|
| **Priya Raman** | QA lead | India | Sceptical. Assumes everything is broken until proven otherwise; enjoys finding edge cases. "What happens if I type *this*?" | Duplicates and keys (Day 4), breaking constraints (Day 7), bug reports, NULL traps |
| **Ingrid Johansson** | Accountant | Sweden | Meticulous. Numbers must add up to the last cent; distrusts anything that "usually works". | Money types (Day 2), budgets, transactions (Days 22–24) |
| **Zeynep Sahin** | Data analyst | Türkiye | Curious; always has one more question for the data. Turns requests from management into queries. | Reports (Week 3), telemetry and slow dashboards (Days 25–26) |
| **Burak Celik** | Backend & database engineer | Türkiye | Pragmatic and unflappable. Thinks about speed, failure and the night shift. | Indexes and EXPLAIN (Days 25–26), roles (Day 27), backups and the server move (Day 30) |

## One-off appearances

| Name | Role | From | Moment |
|------|------|------|--------|
| **Kenji Watanabe** | Programmer | Japan | Among the first hires; his job title is typed as "Programer" — the update anomaly (Day 6) |
| **Omar Haddad** | Accountant | Jordan | The second accountant who touches the same budget as Ingrid (Days 23–24) |

## Only in the data (never speak)

Amara Okafor (producer, Nigeria), Lucas Moreau (sound designer, France), Sofia Herrera (artist, Mexico), Mateus Silva (programmer, Brazil), Deniz Yilmaz (artist, Türkiye), Yuki Tanaka (QA tester, Japan), and every generated employee from the hiring waves.

## Hiring waves

Each week ends with a hiring wave that doubles as review: new rows must respect everything learned so far.

| Day | Wave | The twist | What it reviews |
|----:|------|-----------|-----------------|
| 5 | The first employees | — (the first foreign key is introduced) | INSERT, primary keys |
| 7 | 🔥 Wave 1: a handful of hires | Someone types a department number that does not exist; the foreign key catches it | INSERT, keys, constraints |
| 14 | 🔥 Wave 2: HR sends its hiring list as an old spreadsheet | The list must be normalised before it can go in | 1NF–3NF, INSERT … SELECT, UPSERT |
| 21 | 🔥 Wave 3: management asks about the newcomers | "How many new people joined each department?" | JOIN, GROUP BY, HAVING |
| 24 | Wave 4: 200 hires before launch | The salary budget is updated by two people at the same moment | transactions, locks, lost updates |
