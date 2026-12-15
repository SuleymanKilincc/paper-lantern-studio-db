# 14. Gün — 🔥 2. işe alım dalgası: UPSERT, BCNF ve 4NF

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** dağınık bir listeyi canlı tablolara `INSERT … ON CONFLICT` (**upsert**) ile birleştirmeyi, sessizce kimin kaybolduğunu fark etmeyi ve bonus olarak son iki normal formu: **BCNF** ve **4NF**.

**Bugünkü kod:** yedi adım (son üçü bonus) ve bilerek yaşanan bir hata.

---

## 🔁 7., 12. ve 13. Günleri hatırla

- 7. Gün: `UNIQUE` ve `NOT NULL` yanlış veriyi dışarıda tutar. `employees.work_email` `UNIQUE`.
- 12. Gün: bir tabloyu `trim`, `lower`, `INSERT … SELECT` ile temizle.
- 13. Gün: bir bilgi, bir yer; hiçbir şeyin kaybolmadığını parçaları geri birleştirerek kanıtla.
- Bugün hepsi baskı altında birlikte çalışıyor.

---

## 📖 Hikâye

Pazartesi sabahı. Ingrid, Emre'nin masasına bir dosya bırakıyor.

> **Ingrid:** İK'nın Ocak işe alım listesi. Yedi kişi. On yıldır kullandıkları aynı tablo, o yüzden mucize beklemeyin.
>
> **Marek:** Kolay. Kopyala, yapıştır, öğlene biter.
>
> **Priya:** 2. satıra bak. İsmin önünde boşluk var. Departman küçük harfle "qa". Tarihler gün/ay/yıl, veritabanında ise gerçek tarih. Ayrıca Kenji ve Mateus zaten çalışan.
>
> **Marek:** Yani herkesi yapıştırıp zaten orada olan ikisini mi silerim?
>
> **Emre:** Ya Kenji'nin satırında yeni bir departman varsa? Değişikliği kaybederiz. Bize lazım olan tek komut: yenileri ekle, bildiklerimizi güncelle.
>
> **Hana:** SQL'in bunun için bir sözcüğü var mı?
>
> **Emre:** Var. İnsanlar buna upsert diyor.

---

## 🛠️ Plan

1. Tabloyu geldiği gibi yükle (ham, hepsi metin).
2. İnsanların *işaret ettiği şeylerin* var olduğundan emin ol: önce yeni unvanlar.
3. İnsanları birleştir: yenileri ekle, bilinenleri güncelle.
4. Herkesin geldiğini **kontrol et**.

### 1. Adım — İK'nın tablosu, geldiği gibi

```sql
-- file: 01_hr_sheet.sql
-- Day 14 / step 1: HR's hiring list, exactly as it arrived (dates are day/month/year text)
CREATE TABLE hr_sheet (
    row_no      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name   TEXT,
    job_title   TEXT,
    department  TEXT,
    start_date  TEXT,
    work_email  TEXT
);

INSERT INTO hr_sheet (full_name, job_title, department, start_date, work_email) VALUES
    ('Tomas Novak',     'QA Tester',     'QA',          '11/01/2027', 'tomas.novak@paperlantern.example'),
    (' Chloe Martin ',  'QA Tester',     'qa',          '11/01/2027', ' Chloe.Martin@PaperLantern.example'),
    ('Yuki Tanaka',     'QA Tester',     'QA',          '18/01/2027', 'yuki.tanaka@paperlantern.example'),
    ('Mina Park',       'Programmer',    'Programming', '18/01/2027', 'mina.park@paperlantern.example'),
    ('Kenji Watanabe',  'Programmer',    'Game Design', '01/10/2026', 'kenji@paperlantern.example'),
    ('Mateus Silva',    'Programmer',    'Programming', '01/12/2026', 'mateus@paperlantern.example'),
    ('Zoe Laurent',     'Producer',      'Legal',       '25/01/2027', 'zoe.laurent@paperlantern.example');

SELECT * FROM hr_sheet ORDER BY row_no;
```

- Tuzaklara bak: fazladan boşluklar ve büyük harfler (`' Chloe Martin '`, `'qa'`), `GG/AA/YYYY` metni olarak tarihler, veritabanında zaten olan Kenji ve Mateus ve **Zoe**: departmanı `Legal` yok.

### 2. Adım — yalnızca yeni unvanlar

```sql
-- file: 02_new_jobs.sql
-- Day 14 / step 2: add the job titles we do not know yet; skip the ones we do
INSERT INTO jobs (job_title)
SELECT DISTINCT trim(job_title) FROM hr_sheet
ON CONFLICT (job_title) DO NOTHING;

SELECT * FROM jobs ORDER BY job_title;
```

- `ON CONFLICT (job_title) DO NOTHING` şu demek: bu unvan zaten varsa (`UNIQUE`), o satırı atla ve devam et. Yalnızca **QA Tester** yeni.
- Aynı listenin düz bir `INSERT`'ü ilk tekrarda hata verip dururdu. `DO NOTHING` komutu iki kez çalıştırmayı güvenli yapar.

### 3. Adım — upsert

```sql
-- file: 03_upsert_employees.sql
-- Day 14 / step 3: new people are inserted, people we already have are updated (an "upsert")
INSERT INTO employees (full_name, hired_on, department_id, job_id, work_email)
SELECT trim(h.full_name),
       to_date(trim(h.start_date), 'DD/MM/YYYY'),
       d.department_id,
       j.job_id,
       lower(trim(h.work_email))
FROM hr_sheet AS h
JOIN departments AS d ON lower(d.department_name) = lower(trim(h.department))
JOIN jobs        AS j ON j.job_title = trim(h.job_title)
ON CONFLICT (work_email) DO UPDATE
    SET department_id = EXCLUDED.department_id,
        job_id        = EXCLUDED.job_id
RETURNING full_name, department_id, job_id;
```

- `to_date(metin, 'DD/MM/YYYY')` İK'nın metnini gerçek bir tarihe çevirir. `trim` ve `lower` gerisini temizler.
- `ON CONFLICT (work_email) DO UPDATE SET …` şu demek: bu e-postaya sahip biri zaten varsa (`work_email` `UNIQUE`), hata vermek yerine o satırı **güncelle**. `EXCLUDED` *eklemeye çalıştığımız* satırdır; yani `EXCLUDED.department_id` yeni departmandır.
- `hired_on` `SET` listesinde yok, bu yüzden Kenji ilk işe giriş tarihini korur. Neyin üzerine yazılacağını seçmek işin tamamı.
- `RETURNING` eklenen *ya da* güncellenen satırları yazar. (Bir çakışma da bir identity numarası harcar; id'lerde boşluk olması normaldir.)
- Komut **6** satır döndürdü. Listede **7** vardı.

### 4. Adım — herkes geldi mi?

```sql
-- file: 04_check_the_wave.sql
-- Day 14 / step 4: did everyone on the list arrive?
SELECT count(*)           AS on_the_list,
       count(e.employee_id) AS in_the_database
FROM hr_sheet AS h
LEFT JOIN employees AS e ON e.work_email = lower(trim(h.work_email));

-- Who is missing, and why?
SELECT h.full_name, h.department, h.job_title
FROM hr_sheet AS h
LEFT JOIN employees AS e ON e.work_email = lower(trim(h.work_email))
WHERE e.employee_id IS NULL;

-- The people of the wave, now with real names for department and job
SELECT e.full_name, d.department_name, j.job_title, e.hired_on
FROM hr_sheet AS h
JOIN employees   AS e ON e.work_email    = lower(trim(h.work_email))
JOIN departments AS d ON d.department_id = e.department_id
JOIN jobs        AS j ON j.job_id        = e.job_id
ORDER BY e.hired_on, e.full_name;
```

- `count(*)` listeyi sayar; `count(e.employee_id)` yalnızca eşleşme bulanları sayar, çünkü `count(sütun)` boş değerleri atlar.
- **Zoe yok.** `departments`'a yapılan `JOIN` `Legal`'i bulamadı ve iç birleştirme eşleşmesi olmayan satırları sessizce atar. Hata yok, uyarı yok; bir kişi basitçe yok.
- `LEFT JOIN … WHERE e.employee_id IS NULL`, "kim eşleşmedi?" diye sormanın yolu.
- Kenji artık Game Design'da, eski işe giriş tarihiyle. Mateus'un satırı aynı değerlerle "güncellendi": zararsız.

> **Priya:** Listede yedi, veritabanında altı, ve hata yok. Üç ay sonra bulunan türden bir hata bu.
>
> **Emre:** Bu yüzden her aktarımın son adımı bir sayımdır.

---

## 🚫 Upsert'in hâlâ reddettiği *(bilerek hata verir)*

Aynı komutta aynı e-postaya sahip iki satır:

```sql
INSERT INTO employees (full_name, hired_on, department_id, job_id, work_email)
VALUES ('Anna Berg', CURRENT_DATE, 1, 1, 'same@paperlantern.example'),
       ('Ben Berg',  CURRENT_DATE, 1, 1, 'same@paperlantern.example')
ON CONFLICT (work_email) DO UPDATE SET full_name = EXCLUDED.full_name;
```

- İkinci satır, birincinin aynı komutta az önce oluşturduğu satırı güncellemek zorunda kalırdı. PostgreSQL reddediyor: listede her kişi bir kez olmalı. Upsert'ten önce tekrarları (`DISTINCT` ile) temizle.

---

## 🎓 Bonus: son iki normal form

*(İsteğe bağlı. Yukarıdaki kriz buradan hiçbir şey gerektirmiyor.)*

Aktarımı beklerken Hana: *"QA kimin kimi gözden geçireceğine nasıl karar veriyor?"* Stüdyoda her gözden geçiren **tek bir oyuna** bağlı kalır ve her oyunun iki gözden geçireni vardır.

### 5. Adım — 3NF'nin bağışladığı bir kural

```sql
-- file: 05_bcnf_violation.sql
-- Day 14 / step 5 (bonus): who reviews which tester's session? Every reviewer sticks to one game.
CREATE TABLE review_slots (
    tester_email  VARCHAR(100) NOT NULL REFERENCES testers (email),
    game_title    VARCHAR(100) NOT NULL REFERENCES games (title),
    reviewer      VARCHAR(100) NOT NULL,
    PRIMARY KEY (tester_email, game_title)
);

INSERT INTO review_slots (tester_email, game_title, reviewer) VALUES
    ('aylin.demir@example.org',     'Moonlit Harbor', 'Priya Raman'),
    ('aylin.demir@example.org',     'Paper Kites',    'Tomas Novak'),
    ('diego.fernandez@example.org', 'Moonlit Harbor', 'Priya Raman'),
    ('diego.fernandez@example.org', 'Paper Kites',    'Tomas Novak'),
    ('elif.kaya@example.org',       'Moonlit Harbor', 'Yuki Tanaka'),
    ('elif.kaya@example.org',       'Paper Kites',    'Chloe Martin'),
    ('lars.olsen@example.org',      'Paper Kites',    'Tomas Novak'),
    ('noah.becker@example.org',     'Moonlit Harbor', 'Yuki Tanaka'),
    ('sakura.ito@example.org',      'Paper Kites',    'Chloe Martin');

SELECT count(*)                                   AS rows_in_the_table,
       count(DISTINCT reviewer)                   AS reviewers,
       count(DISTINCT (reviewer, game_title))     AS reviewer_game_pairs,
       count(DISTINCT game_title)                 AS games,
       count(DISTINCT (game_title, reviewer))     AS game_reviewer_pairs,
       count(DISTINCT (tester_email, reviewer))   AS tester_reviewer_pairs
FROM review_slots;
```

- Anahtar `(tester_email, game_title)`. Sayımlar bize şunu söylüyor:
  - `reviewer → game_title` geçerli: 4 gözden geçiren, 4 (reviewer, game) çifti.
  - `game_title → reviewer` geçerli değil: 2 oyun, 4 çift.
  - `(tester_email, reviewer)` *de* bir anahtar: 9 satır için 9 çift.
- `game_title` bir aday anahtarın parçası, bu yüzden **3NF**'nin itirazı yok. Ama `reviewer`, `game_title`'ı belirliyor ve `reviewer` bir anahtar **değil**. **Boyce-Codd normal formu (BCNF)** der ki: *her okun sol tarafı bir anahtar olmalı.* Bu tablo bunu bozuyor ve belli oluyor: Priya diğer oyuna geçince bütün satırlarının değişmesi gerekir.

### 6. Adım — oka göre böl

```sql
-- file: 06_bcnf_split.sql
-- Day 14 / step 6 (bonus): the arrow reviewer -> game gets its own table
CREATE TABLE reviewer_games (
    reviewer    VARCHAR(100) PRIMARY KEY,
    game_title  VARCHAR(100) NOT NULL REFERENCES games (title)
);

INSERT INTO reviewer_games (reviewer, game_title)
SELECT DISTINCT reviewer, game_title FROM review_slots;

CREATE TABLE reviews (
    tester_email  VARCHAR(100) NOT NULL REFERENCES testers (email),
    reviewer      VARCHAR(100) NOT NULL REFERENCES reviewer_games (reviewer),
    PRIMARY KEY (tester_email, reviewer)
);

INSERT INTO reviews (tester_email, reviewer)
SELECT tester_email, reviewer FROM review_slots;

-- join back: do we get the nine rows we started with?
SELECT count(*) AS rows_that_match
FROM review_slots AS s
JOIN reviews        AS r ON r.tester_email = s.tester_email AND r.reviewer = s.reviewer
JOIN reviewer_games AS g ON g.reviewer = r.reviewer
WHERE g.game_title = s.game_title;

DROP TABLE review_slots;
```

- `reviewer_games` her gözden geçirenin hangi oyunda çalıştığını bir kez söyler. `reviews` kimin kimi gözden geçirdiğini söyler. Geri birleştirme sayımı yine 9: kayıpsız.
- Dürüst bedel: eski "test oyuncusu ve oyun başına bir gözden geçiren" kuralı artık bir anahtarla korunamıyor. BCNF bazen bir kuraldan vazgeçirir; 3NF asla. Bu yüzden birçok gerçek tasarım 3NF'de durur.

### 7. Adım — dördüncü normal form

```sql
-- file: 07_fourth_normal_form.sql
-- Day 14 / step 7 (bonus): what one table for games AND devices would look like
SELECT p.email, p.game_title, d.device
FROM playtests AS p
JOIN tester_devices AS d ON d.email = p.email
ORDER BY p.email, p.game_title, d.device;
```

- Oyunlar **ve** cihazlar için tek tablo şöyle olurdu: 16 satır, her birleşim için bir satır. Aylin yeni bir cihaz alırsa? Oynadığı **her oyun için** bir yeni satır.
- Bir test oyuncusunun oyunları ve cihazları birbirine bağlı değil. İkisi de yalnızca test oyuncusuna bağlı; bu bir **çok değerli bağımlılık**. **Dördüncü normal form (4NF)** der ki: bağımsız listeleri ayrı tablolarda tut. 12. Günde tam olarak bunu sezgiyle yaptık.

---

## 🔍 Bir şey eksik — bilerek

Tasarım bitti: anahtarlı, kurallı, bağımlılıkları doğru yerde tablolar. Ama şimdiye kadar yalnızca veri *koyduk*. **3. Hafta** *soru sormakla* ilgili: **15. Gün** filtreleme, sıralama ve `NULL`'ın hileleriyle başlıyor, Marek'in isteğiyle: "herkese kıdem etiketi koy".

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. <code>ON CONFLICT (work_email) DO UPDATE SET job_id = EXCLUDED.job_id</code> ifadesinde <code>EXCLUDED</code> nedir?</summary>

Eklemeye çalıştığın satır. Tablo adı eski değerleri verir; `EXCLUDED` yenileri. `SET` listesinde olmayan bir sütun eski değerini korur.
</details>

<details>
<summary>2. Zoe'nin departmanı Legal yoktu ve INSERT JOIN kullanıyordu. Satırına ne oldu?</summary>

Sessizce atıldı: hata yok, bir satır eksik. Düz bir birleştirme yalnızca eşleşmesi olan satırları tutar; bu yüzden her aktarımdan sonra sayıları karşılaştır.
</details>

<details>
<summary>3. <code>reviewer → game_title</code> geçerli ama <code>reviewer</code> bir anahtar değil. Hangisi doğru?</summary>

BCNF bozuluyor ve 3NF yine geçiyor, çünkü `game_title` bir aday anahtarın parçası. BCNF daha sıkı kural.
</details>

<details>
<summary>4. Bir test oyuncusunun oyunları ve cihazları bağımsız listeler. İkisini tutan tek bir tablonun bedeli ne?</summary>

Yeni bir cihaz, test oyuncusunun oynadığı her oyun için bir yeni satır ister. Bağımsız listeler tek tabloda çarpılır; dördüncü normal form onları ayırır.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Ingrid:** İK aradı. Zoe'nin departmanı yeni bir tane: Legal, birinci katta, bütçesi 50 000. Aktarım, kimse iki kez eklenmeden bitirilebilir mi?

Önce bütün adımları çalıştır, sonra:

1. `departments` tablosuna `Legal` departmanını ekle: kat 1, bütçe 50000.
2. 3. Adımın upsert'ini **yeniden**, değiştirmeden çalıştır.
3. Zoe görünmeli ve kimse çoğalmamalı: toplam 16 çalışan.

<details>
<summary>İpuçları</summary>

1. ```
   INSERT INTO departments (department_name, floor, budget) VALUES ('Legal', 1, 50000);
   ```
2. 3. Adımdaki komutu kopyala. `ON CONFLICT` sayesinde iki kez çalıştırmak güvenli: bilinen altı kişi aynı değerlerle güncellenir ve Zoe'nin satırı artık departmanını bulur.
3. 4. Adımı tekrar çalıştır: listede 7, veritabanında 7.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day14-upsert-and-bcnf/01_hr_sheet.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day14-upsert-and-bcnf/01_hr_sheet.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `07_…`'e kadar tekrar et. (Önce 1'den 13'e kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** upsert · `ON CONFLICT` · `DO NOTHING` · `DO UPDATE` · `EXCLUDED` · `RETURNING` · BCNF · çok değerli bağımlılık · 4NF

**Sıradaki:** 15. Gün — 3. Hafta başlıyor: filtreleme, sıralama ve NULL tuzakları.
