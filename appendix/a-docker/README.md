# Appendix A — PostgreSQL on your computer (Docker)

> 🇹🇷 [Bu ekin Türkçesi](README.tr.md)

**Optional.** The website runs PostgreSQL inside your browser, and that is enough for the whole course.
Your own server is useful later: on Days 23–24 two people work on the same data at the same time, which needs two real connections, and tools like pgAdmin need a real server to connect to.

---

## 📦 What is Docker?

Installing PostgreSQL by hand means adding programs, settings and services to your computer, one by one. Removing them cleanly later is hard.

**Docker** runs software inside a **container**: a sealed box that already holds everything the program needs.
Think of a shipping container. The ship does not care what is inside; every container has the same shape, so it is loaded, moved and unloaded the same way. When you are done, you throw the box away and your computer is as clean as before.

## 🔤 Four words

| Word | Meaning | In this project |
|------|---------|-----------------|
| **Image** | The template of a box: a frozen, read-only copy of a program and everything it needs. | `postgres:16` — PostgreSQL version 16 |
| **Container** | A running box made from an image. You can start many containers from one image. | `company-postgres` |
| **Volume** | A storage space outside the box. When the container is deleted, the volume — and your data — stays. | `company_pgdata` |
| **Port** | A numbered door. `5433:5432` means: door 5433 on your computer leads to door 5432 inside the box. | PostgreSQL listens on 5432 inside; you connect to 5433 |

Why 5433 and not 5432? If PostgreSQL is already installed on your computer, it is probably using 5432. Using another door outside avoids the clash.

---

## 🧾 The project's `docker-compose.yml`, line by line

Starting containers with long commands is error-prone, so the project describes them in one file. `docker compose` reads it.

```yaml
# file: ../../docker-compose.yml
services:
  db:
    image: postgres:16
    container_name: company-postgres
    environment:
      POSTGRES_USER: company_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: company_db
    ports:
      - "5433:5432"
    volumes:
      - company_pgdata:/var/lib/postgresql/data

  pgadmin:
    image: dpage/pgadmin4
    container_name: company-pgadmin
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@example.com
      PGADMIN_DEFAULT_PASSWORD: ${DB_PASSWORD}
    ports:
      - "5051:80"

volumes:
  company_pgdata:
```

- `services:` — the containers this project needs. There are two: `db` and `pgadmin`.
- `image: postgres:16` — build the `db` box from the official PostgreSQL 16 image. Docker downloads it the first time.
- `container_name: company-postgres` — a fixed, readable name, used in every `docker exec` command.
- `environment:` — settings passed into the box. The PostgreSQL image creates this user and this database on first start.
- `${DB_PASSWORD}` — not written in the file: Docker reads it from your `.env` file, which is never committed to git.
- `ports: "5433:5432"` — your computer's door 5433 → the box's door 5432.
- `volumes: company_pgdata:/var/lib/postgresql/data` — PostgreSQL keeps its data in that folder inside the box; the folder is really the `company_pgdata` volume, so the data survives when the box is removed.
- `pgadmin` — a second box with **pgAdmin**, a web interface for PostgreSQL, on http://localhost:5051.

---

## ▶️ Commands

**1. Install Docker Desktop** from [docker.com](https://www.docker.com/products/docker-desktop/) and start it. On Windows it uses **WSL 2**, and virtualisation must be enabled in the BIOS (it usually is).

**2. Create your `.env` file** next to `docker-compose.yml`, by copying `.env.example` and choosing a password:

```
DB_PASSWORD=choose_your_own
```

**3. Start the boxes** (`up` = create and start, `-d` = in the background, give me my terminal back):

```bash
docker compose up -d
```

**4. Check that they are running** (`ps` = list running containers):

```bash
docker ps
```

**5. Open a SQL prompt inside the box:**

```bash
docker exec -it company-postgres psql -U company_user -d company_db
```

| Piece | Meaning |
|-------|---------|
| `docker exec` | run a command inside a container that is already running |
| `-it` | interactive, with a terminal: you can type into it |
| `company-postgres` | which container |
| `psql` | PostgreSQL's command-line client |
| `-U company_user -d company_db` | log in as this user, to this database |

Type SQL, end each statement with `;`, and leave with `\q`.

**6. Run a lesson's SQL file.** The file is on your computer; `psql` is inside the box. We send the file's text into the box:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day01-your-first-table/01_create_departments.sql
```

```powershell
Get-Content days/day01-your-first-table/01_create_departments.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Why two versions? In Bash (Linux, macOS, Git Bash) `<` means "feed this file in as input". **PowerShell does not support `<`**, so we read the file with `Get-Content` and pipe (`|`) it in. Note `-i` without `t`: input comes from the file, not from a keyboard.

**7. Stop the boxes:**

```bash
docker compose down
```

Your data stays in the volume and is there again after the next `up`. To delete the data as well, use `docker compose down -v` — it cannot be undone.

---

## 🖥️ pgAdmin (optional)

1. Open http://localhost:5051 and log in with `admin@example.com` and the password from your `.env`.
2. *Register → Server.* Name: anything. On the *Connection* tab:
   - Host: **`db`** — not `localhost`! pgAdmin runs in its own box, and inside Docker's network the database box is called by its service name.
   - Port: **5432** — the door inside the network, not the 5433 on your computer.
   - Username: `company_user`, password: the one from your `.env`.

---

## 🧯 Troubleshooting

| Message | Cause | Fix |
|---------|-------|-----|
| `failed to connect to the docker API` | Docker Desktop is not running | Start Docker Desktop and wait until it says it is running |
| `port is already allocated` | Something else uses port 5433 or 5051 | Change the left number in `ports:`, e.g. `"5434:5432"` |
| `Conflict. The container name "/company-postgres" is already in use` | An old container with the same name exists | `docker ps -a` to see it; remove or rename the old one |
| `password authentication failed` | The password changed after the volume was first created | The password is set only on the very first start. Use the old one, or `docker compose down -v` to start fresh (deletes data) |
| Docker Desktop on Windows will not start the engine | Virtualisation is switched off, e.g. `hypervisorlaunchtype` was set to `off` for a game | In an administrator PowerShell: `bcdedit /set hypervisorlaunchtype auto`, then restart the computer |
