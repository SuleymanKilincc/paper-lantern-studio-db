# 9. Gün — Bire bir ve çoka çok

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** **çoka çok** bir ilişkiyi araya bir tablo koyarak, **bire bir** bir ilişkiyi ise `UNIQUE` bir yabancı anahtarla saklamak.

**Bugünkü kod:** altı adım ve bilerek yaşanan üç hata.

---

## 🔁 8. Günü hatırla

- Kardinaliteyi bulmak için iki soru sor: **1:1**, **1:N** ya da **M:N**.
- **1:N**'i zaten kurabiliyorsun: "çok" tarafına bir yabancı anahtar.
- Çalışan – Oyun **evet / evet** çıkmıştı. Tek bir yabancı anahtar bunu tutamaz.

---

## 📖 Hikâye

> **Marek:** İşte iki oyunumuz: **Moonlit Harbor** ve **Paper Kites**!
>
> **Ingrid:** Güzel. Kimin hangisinde, haftada kaç saat çalıştığını bilmem gerekiyor.
>
> **Marek:** Kolay. `employees` tablosuna iki sütun: `game1` ve `game2`.
>
> **Priya:** Üçüncü oyun gelince?
>
> **Marek:** …`game3`.
>
> **Emre:** Bir işlemin (transaction) içinde deneyelim, sonra çöpe atarız.

---

## 🧱 Tek bir sütun neden "çok"u tutamaz

### 1. Adım — Marek'in fikri

```sql
-- file: 01_one_column_per_game.sql
-- Day 9 / step 1: Marek's idea, one column per game (then we undo it)
BEGIN;
ALTER TABLE employees ADD COLUMN game1 VARCHAR(50), ADD COLUMN game2 VARCHAR(50);

UPDATE employees SET game1 = 'Moonlit Harbor', game2 = 'Paper Kites' WHERE full_name = 'Hana Kim';
UPDATE employees SET game1 = 'Paper Kites' WHERE full_name = 'Kenji Watanabe';

-- Who works on Paper Kites? Every game column has to be searched.
SELECT full_name, game1, game2
FROM employees
WHERE game1 = 'Paper Kites' OR game2 = 'Paper Kites'
ORDER BY employee_id;

ROLLBACK;
```

"Çalışıyor", ama bedeline bak:

- Üçüncü oyun, **tabloyu değiştirmek** demek; ardından oyun sütunlarını sayan her sorguyu da.
- Paper Kites Hana'da `game2`'de, Kenji'de `game1`'de: aynı bilgi iki ayrı yerde.
- Oyun adları yine düz metin (merhaba, "Programer").
- **Haftalık saat** nereye yazılacak? `hours1`, `hours2`, …

---

## 🧱 Ortadaki tablo

Püf noktası: ilişkiyi iki taraftan birinin *içinde* saklamaktan vazgeç. Ona kendi tablosunu ver ve **her ikili için bir satır** yaz: *bu kişi bu oyunda çalışıyor*. Adı **ara tablo** (junction, bridge ya da bağlantı tablosu).

Bir sinema bileti düşün. Bir kişi çok film izler, bir filmi çok kişi izler. Kimse filmleri kişinin üstüne ya da kişileri filmin üstüne yazmaz: her **bilet** bir ikiliyi kaydeder ve o ikiliye ait bilgiyi, mesela koltuğu taşır.

![Çalışan Oyunda çalışır, çoka çok; hem çizim hem üç tablo olarak](junction.tr.svg)

<div data-widget="junction">

| game_id | employee_id | anlamı |
|--------:|------------:|--------|
| 1 | 1 | Emre, Moonlit Harbor'da çalışıyor |
| 1 | 3 | Hana, Moonlit Harbor'da çalışıyor |
| 2 | 3 | Hana, Paper Kites'ta çalışıyor |
| 2 | 4 | Kenji, Paper Kites'ta çalışıyor |

Hana iki kez geçiyor, her oyun da. Bir **ikili** ise asla iki kez geçmiyor.

</div>

---

## 🛠️ Kuralım

### 2. Adım — oyunlar

```sql
-- file: 02_create_games.sql
-- Day 9 / step 2: a game is a thing of its own, so it gets its own table
CREATE TABLE games (
    game_id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title            VARCHAR(100) NOT NULL UNIQUE,
    planned_release  DATE
);

INSERT INTO games (title, planned_release) VALUES
    ('Moonlit Harbor', '2027-09-01'),
    ('Paper Kites', NULL);

SELECT * FROM games ORDER BY game_id;
```

- `planned_release` NULL olabilir: Paper Kites için henüz kimse tarih vermeye cesaret edemedi.

### 3. Adım — ara tablo

```sql
-- file: 03_create_assignments.sql
-- Day 9 / step 3: the table in the middle, one row for each "this person works on this game"
CREATE TABLE assignments (
    game_id         INTEGER NOT NULL REFERENCES games (game_id),
    employee_id     INTEGER NOT NULL REFERENCES employees (employee_id),
    hours_per_week  INTEGER NOT NULL
        CONSTRAINT hours_realistic CHECK (hours_per_week BETWEEN 1 AND 40),
    PRIMARY KEY (game_id, employee_id)
);
```

- **İki yabancı anahtar**: her satır bir oyunu ve bir kişiyi gösterir.
- `PRIMARY KEY (game_id, employee_id)` bir **bileşik anahtar**: sütunların hiçbiri tek başına tekil değil, **ikili** tekil.
- `hours_per_week` bir **ilişki niteliği**: ne Hana'nın ne de oyunun bilgisi; Hana'nın *o oyundaki* bilgisi.

### 4. Adım — kim neyde çalışıyor

```sql
-- file: 04_fill_assignments.sql
-- Day 9 / step 4: who works on what
INSERT INTO assignments (game_id, employee_id, hours_per_week) VALUES
    (1,  1, 20),   -- Moonlit Harbor: Emre
    (1,  2, 15),   --                 Marek
    (1,  3, 10),   --                 Hana
    (1,  7, 15),   --                 Priya
    (1, 11, 30),   --                 Mateus
    (2,  2, 20),   -- Paper Kites:    Marek
    (2,  3, 20),   --                 Hana
    (2,  4, 35),   --                 Kenji
    (2,  5, 30);   --                 Sofia

SELECT * FROM assignments ORDER BY game_id, employee_id;
```

- Tabloda yalnızca sayılar var. Amaç da bu: adlar ve oyun adları kendi tablolarında **bir kez** yazılı.

### 5. Adım — iki taraftan oku

```sql
-- file: 05_read_both_ways.sql
-- Day 9 / step 5: read the relationship from both sides
-- Who works on Moonlit Harbor?
SELECT e.full_name, a.hours_per_week
FROM assignments AS a
JOIN employees AS e ON e.employee_id = a.employee_id
JOIN games AS g ON g.game_id = a.game_id
WHERE g.title = 'Moonlit Harbor'
ORDER BY a.hours_per_week DESC, e.full_name;

-- Which games does Hana work on?
SELECT g.title, a.hours_per_week
FROM assignments AS a
JOIN games AS g ON g.game_id = a.game_id
JOIN employees AS e ON e.employee_id = a.employee_id
WHERE e.full_name = 'Hana Kim'
ORDER BY g.title;
```

- Ortadan başla ve her iki tarafa birer kez **birleştir**. Aynı tablo iki soruyu da cevaplıyor.

---

## 🅿️ Bire bir

> **Ingrid:** Ev sahibi bize üç park yeri verdi. Her yere bir kişi, her kişiye bir yer. Bir daha arabuluculuk yapmayacağım.

Yabancı anahtar tek başına birçok satırın aynı kişiyi göstermesine izin verir. **`UNIQUE`** ekle, her kişi **en fazla bir kez** gösterilebilsin: bire bir.

### 6. Adım — park yerleri

```sql
-- file: 06_parking_spaces.sql
-- Day 9 / step 6: one-to-one, a foreign key that is also UNIQUE
CREATE TABLE parking_spaces (
    space_code   VARCHAR(5) PRIMARY KEY,
    employee_id  INTEGER UNIQUE REFERENCES employees (employee_id)
);

INSERT INTO parking_spaces (space_code, employee_id) VALUES
    ('P1', 1),      -- Emre
    ('P2', 3),      -- Hana
    ('P3', NULL);   -- free

SELECT p.space_code, e.full_name
FROM parking_spaces AS p
LEFT JOIN employees AS e ON e.employee_id = p.employee_id
ORDER BY p.space_code;
```

- **Anahtar hangi tarafa?** Genellikle dolu olacağı tarafa. Üç yer, on bir kişi: `employees` üzerindeki bir `parking_space` sütunu neredeyse her satırda boş kalırdı.
- Birden fazla boş yer sorun değil: `UNIQUE`, NULL'ları birbirine eşit saymaz (2. Gün: "bilinmeyen" hiçbir şeye eşit değildir).
- Veritabanı panelindeki diyagrama bak: bu çizginin iki ucuna da **1** yazıyor.

---

## 🚫 Veritabanının reddettikleri *(üçü de bilerek hata verir)*

Hana'yı Moonlit Harbor'a ikinci kez ekle:

```sql
INSERT INTO assignments (game_id, employee_id, hours_per_week) VALUES (1, 3, 5);
```

Hana'yı var olmayan bir oyuna ata:

```sql
INSERT INTO assignments (game_id, employee_id, hours_per_week) VALUES (9, 3, 5);
```

Hana'ya ikinci bir park yeri ver:

```sql
UPDATE parking_spaces SET employee_id = 3 WHERE space_code = 'P3';
```

- Sırasıyla: bileşik **birincil anahtar**, **yabancı anahtar** ve **`UNIQUE`**. Çizdiğin her kuralı artık veritabanı uyguluyor.

---

## 🧭 Üç şekil

| Kardinalite | Nasıl kurulur | Stüdyoda |
|-------------|---------------|----------|
| **1:N** | "çok" tarafında yabancı anahtar | `employees.department_id` |
| **1:1** | yabancı anahtar **+ UNIQUE** | `parking_spaces.employee_id` |
| **M:N** | iki yabancı anahtarlı **ara tablo** | `assignments` |

---

## 🔍 Bir şey eksik — bilerek

Bugünkü tabloları tek tek, el yordamıyla kurduk. Bir de: bir oyun iptal edilirse atamalarına ne olmalı? **10. Gün**, bütün bir çizimi bir tarifle tabloya dönüştürüyor; bu soru da dâhil.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. "Hana haftada 20 saatini Paper Kites'a ayırıyor." 20 nereye ait?</summary>

`assignments`'a. Bu ikilinin bilgisi; ne Hana'nın ne de oyunun.
</details>

<details>
<summary>2. <code>parking_spaces.employee_id</code>'yi bire çok yerine bire bir yapan ne?</summary>

`UNIQUE`. O olmasaydı birçok park yeri aynı kişiyi gösterebilirdi.
</details>

<details>
<summary>3. <code>assignments</code>'ın birincil anahtarı neden iki sütun?</summary>

Tekrar etmemesi gereken şey ikili. Aynı kişi birkaç oyunda olabilir, bir oyunda da birkaç kişi.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Priya:** Her oyunun hangi platformlarda çıkacağını bilmem lazım. Bir oyun, birkaç platform. Bir platform, birkaç oyun.

Önce bütün adımları çalıştır, sonra:

1. `platforms` (`platform_id`, `platform_name`) tablosunu ve `game_platforms` (`game_id`, `platform_id`) ara tablosunu oluştur. Birincil anahtarı sen seç.
2. Birkaç platform ekle. Moonlit Harbor'ı **ikisine**, Paper Kites'ı en az birine koy.
3. Marek bisikleti bırakıyor: ona **P3** park yerini ver.
4. Düşün: `game_platforms` içinde `release_date` sütunu olabilir mi? Ne anlama gelirdi?

<details>
<summary>İpuçları</summary>

1. ```
   CREATE TABLE platforms (
       platform_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
       platform_name  VARCHAR(30) NOT NULL UNIQUE
   );

   CREATE TABLE game_platforms (
       game_id      INTEGER NOT NULL REFERENCES games (game_id),
       platform_id  INTEGER NOT NULL REFERENCES platforms (platform_id),
       PRIMARY KEY (game_id, platform_id)
   );
   ```
2. ```
   INSERT INTO platforms (platform_name) VALUES ('PC'), ('Console'), ('Mobile');
   INSERT INTO game_platforms (game_id, platform_id) VALUES (1, 1), (1, 2), (2, 3);
   ```
3. `UPDATE parking_spaces SET employee_id = 2 WHERE space_code = 'P3';`
4. Evet: **o oyunun o platformda** çıktığı gün. Bir ilişki niteliği daha.
</details>

<div data-widget="checks">

*Web sitesinde **Çalışmamı kontrol et** bu görevlerden hangilerinin tamam olduğunu gösterir.*

</div>

---

<details>
<summary>💻 Kendi bilgisayarında çalıştır (isteğe bağlı)</summary>

Web sitesi tarayıcının içinde gerçek bir PostgreSQL çalıştırır, hiçbir şey kurmana gerek yok.
Kendi sunucunu istiyorsan ve Docker'ı hiç kullanmadıysan [Ek A](../../appendix/a-docker/README.tr.md) ile başla. Sonra dosyaları sırayla çalıştır. Bash / Git Bash:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day09-one-to-one-many-to-many/01_one_column_per_game.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day09-one-to-one-many-to-many/01_one_column_per_game.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `06_…`'ya kadar tekrar et. (Önce 1'den 8'e kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** çoka çok · ara tablo · bileşik birincil anahtar · ilişki niteliği · bire bir

**Sıradaki:** 10. Gün — ER diyagramından tablolara.
