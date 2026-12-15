# 13. Gün — İkinci ve üçüncü normal form

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** bir tabloyu fonksiyonel bağımlılıkları boyunca kesmeyi (**ikinci** ve **üçüncü normal form**) ve hiçbir şeyin kaybolmadığını nasıl kanıtlayacağını.

**Bugünkü kod:** beş adım ve bilerek yaşanan iki hata.

---

## 🔁 11. ve 12. Günleri hatırla

- 11. Gün: `X → Y` demek, X'te aynı olan satırlar Y'de de aynıdır. Bir anahtar bütün satırı belirler.
- 12. Gün: test oyuncusu tablosu `playtests` ve `tester_devices` içinde temiz satırlara dönüştü.
- 12. Günün sonunda `playtests` tablosunun bir kişinin adını ve ülkesini her oyun satırında tekrarladığını gördük. Bugün bunu, bilerek ve bir yöntemle düzeltiyoruz.

---

## 📖 Hikâye

> **Priya:** Aylin Demir Berlin'e taşınıyor. Ülkesi Türkiye'den Almanya'ya değişiyor.
>
> **Emre:** `playtests` içinde kaç satır onun ülkesini söylüyor?
>
> **Priya:** İki tane, oyun başına bir. Para birimi de iki hücre daha. Birini kaçırırsam Aylin hem Almanya'da *hem* Türkiye'de, ve lirayla ödeniyor.
>
> **Ingrid:** Ödemeyi yapan da benim. Her bilginin tam olarak tek bir yerde olmasını istiyorum.
>
> **Hana:** 11. Gündeki oklar var. Bu tablo için çizin ve hangilerinin anahtardan başlamadığına bakın.
>
> **Emre:** Yöntemin tamamı bu. Bugün iki adı oluyor.

---

## 🪜 Merdiven

| Normal form | Kural | Bozarsan ne olur |
|-------------|-------|------------------|
| 1NF (12. Gün) | hücre başına tek değer, her satırın bir anahtarı var | hücrelerde listeler |
| **2NF** | her sütun **anahtarın tamamına** bağlı, yalnızca bir parçasına değil | anahtarın aynı yarısını paylaşan her satırda tekrarlanan bir bilgi |
| **3NF** | her sütun **anahtardan başka hiçbir şeye** bağlı değil, başka bir anahtar olmayan sütuna da | aynı anahtar-dışı değeri paylaşan her satırda tekrarlanan bir bilgi |

Akılda tutmanın yolu: *"anahtar, anahtarın tamamı ve anahtardan başka hiçbir şey."*

---

## 🔎 1. Adım — okları bul

```sql
-- file: 01_find_the_dependencies.sql
-- Day 13 / step 1: what depends on what in playtests? (the counting test from Day 11)
SELECT count(*)                                  AS rows_in_the_table,
       count(DISTINCT (email, game_title))       AS key_pairs,
       count(DISTINCT email)                     AS testers,
       count(DISTINCT (email, tester_name))      AS email_name_pairs,
       count(DISTINCT (email, country))          AS email_country_pairs,
       count(DISTINCT country)                   AS countries,
       count(DISTINCT (country, currency))       AS country_currency_pairs
FROM playtests;
```

- 9 satır ve 9 farklı (email, game_title) çifti: anahtar çalışıyor.
- 6 test oyuncusu ve yine 6 (email, ad) çifti ve 6 (email, ülke) çifti: `email → tester_name, country`.
- 5 ülke ve 5 (ülke, para birimi) çifti: `country → currency`.

Yani resim şöyle:

![playtests, playtests ve testers olarak, sonra testers ve countries olarak bölünüyor](normal-forms.tr.svg)

---

## ✂️ İkinci normal form: anahtarın tamamı

`email → tester_name, country, currency`, `(email, game_title)` anahtarının **yarısından** başlıyor. Bu bir **kısmi bağımlılık**. *Kişi* hakkındaki bilgiler, kişinin oynadığı her *oyun* için tekrarlanıyor.

(Yalnızca **bileşik** anahtarlı bir tablo 2NF'yi bozabilir. Anahtar tek sütunsa "anahtarın bir parçası" diye bir şey yoktur.)

### 2. Adım — email'e bağlı olanı taşı

```sql
-- file: 02_second_normal_form.sql
-- Day 13 / step 2: everything that depends on email alone leaves for its own table (second normal form)
CREATE TABLE playtests_before AS SELECT * FROM playtests;   -- a safety copy, to prove nothing is lost

CREATE TABLE testers (
    email        VARCHAR(100) PRIMARY KEY,
    tester_name  VARCHAR(100) NOT NULL,
    country      VARCHAR(50)  NOT NULL,
    currency     CHAR(3)      NOT NULL
);

INSERT INTO testers (email, tester_name, country, currency)
SELECT DISTINCT email, tester_name, country, currency FROM playtests;

ALTER TABLE playtests      ADD FOREIGN KEY (email) REFERENCES testers (email);
ALTER TABLE tester_devices ADD FOREIGN KEY (email) REFERENCES testers (email);
ALTER TABLE playtests DROP COLUMN tester_name, DROP COLUMN country, DROP COLUMN currency;

SELECT * FROM testers ORDER BY email;
SELECT * FROM playtests ORDER BY email, game_title;
```

- İlk satır tablonun bir **güvenlik kopyası**. Kesmeden önce geri dönüş yolunu tut; 4. Adım onu kullanıyor.
- `testers` kişi başına bir satır. `SELECT DISTINCT` tekrarları birleştirir; aynı email'in iki satırı birbiriyle çelişseydi yeni birincil anahtar onları reddederdi ve veri sana bağımlılığa hiç uymadığını söylemiş olurdu.
- Artık hem `playtests` hem `tester_devices`, `testers`'ı gösteriyor. Bilinmeyen bir test oyuncusu için cihaz eklemek artık mümkün değil.
- Üç sütun `playtests`'ten silinir: yalnızca anahtar kalır.

---

## ✂️ Üçüncü normal form: anahtardan başka hiçbir şey

`testers` içinde para birimi `country`'ye, `country` de `email`'e bağlı. Para birimi anahtara yalnızca başka bir sütun **üzerinden** ulaşıyor: bir **geçişli bağımlılık**. Her Türk test oyuncusu "TRY"yi tekrarlıyor.

### 3. Adım — anahtar-dışına bağlı olanı taşı

```sql
-- file: 03_third_normal_form.sql
-- Day 13 / step 3: country decides currency, and country is not the key, so it gets its own table (third normal form)
CREATE TABLE countries (
    country   VARCHAR(50) PRIMARY KEY,
    currency  CHAR(3)     NOT NULL
);

INSERT INTO countries (country, currency)
SELECT DISTINCT country, currency FROM testers;

ALTER TABLE testers ADD FOREIGN KEY (country) REFERENCES countries (country);
ALTER TABLE testers DROP COLUMN currency;

SELECT * FROM countries ORDER BY country;
SELECT * FROM testers ORDER BY email;
```

- `countries` ülke başına bir satır, para birimiyle birlikte. `testers.country` artık onu gösteriyor.
- Pratik kural: bir anahtar-dışı sütun bir okun sol tarafıysa, **o** başka bir yerde anahtar olmalıdır.

---

## ✅ Hiçbir şey kaybolmadı

### 4. Adım — geri birleştir ve say

```sql
-- file: 04_join_back_to_prove.sql
-- Day 13 / step 4: joining the three tables back must give exactly the rows we started with
SELECT count(*) AS rows_that_match
FROM playtests_before AS b
JOIN playtests AS p ON p.email = b.email AND p.game_title = b.game_title
JOIN testers   AS t ON t.email = p.email
JOIN countries AS c ON c.country = t.country
WHERE t.tester_name = b.tester_name
  AND t.country     = b.country
  AND c.currency    = b.currency;

DROP TABLE playtests_before;
```

- Üç tablo yeniden birleştirilince başladığımız dokuz satırı **tam olarak** geri vermeli. Eşleşen satır sayısı 9.
- Bir tabloyu, birleştirme onu geri getirecek şekilde bölmeye **kayıpsız ayrıştırma** denir. Fonksiyonel bir bağımlılık boyunca bölmek her zaman kayıpsızdır.
- Güvenlik kopyası ancak şimdi silinir.

### 5. Adım — bir kez değiştir

```sql
-- file: 05_change_it_once.sql
-- Day 13 / step 5: a fact lives in one place, so a change is one UPDATE (then we undo it)
BEGIN;

UPDATE testers SET country = 'Germany' WHERE email = 'aylin.demir@example.org';

SELECT p.email, p.game_title, t.country, c.currency
FROM playtests AS p
JOIN testers   AS t ON t.email   = p.email
JOIN countries AS c ON c.country = t.country
WHERE p.email = 'aylin.demir@example.org'
ORDER BY p.game_title;

ROLLBACK;
```

- Tek satırda tek `UPDATE`, ve Aylin'in iki oyunu da Almanya ve EUR diyor. Hiçbir şey çelişemez, çünkü hiçbir şey iki kez yazılı değil. (İşlem geri alınır, yani Aylin Türkiye'de kalır.)

---

## 🚫 Yapının artık reddettikleri *(ikisi de bilerek hata verir)*

Stüdyonun hiç duymadığı bir ülkeden bir test oyuncusu:

```sql
INSERT INTO testers (email, tester_name, country) VALUES ('new.tester@example.org', 'New Tester', 'Atlantis');
```

Türkiye için ikinci, çelişen bir para birimi:

```sql
INSERT INTO countries (country, currency) VALUES ('Turkey', 'EUR');
```

- Birincisini yabancı anahtar, ikincisini birincil anahtar durdurur. Bugünden önce ikisi de sessizce mümkündü.

---

## 🔍 Bir şey eksik — bilerek

Çoğu tasarım üçüncü normal formda durabilir. Ama iki şüphe kalıyor:

- Bir tablo 3NF'yi geçip yine de sol tarafı anahtar olmayan bir oka sahip olabilir (alışılmadık durumlarda). Daha sıkı kural **BCNF**.
- 12. Günün uyarısını hatırla: bir test oyuncusunun oyunları ve cihazları bağımsız listeler. Onları ayrı tablolarda tutmak sezgiyle uyguladığımız bir kuraldı. Bunun da bir adı var: **dördüncü normal form**.

**14. Gün** ikisini de bonus olarak ele alıyor, sonra işe alım dalgası geliyor: İK işe alım listesini eski bir tablo olarak gönderiyor ve 11'den 13'e kadar her şeyin baskı altında çalışması gerekiyor.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Anahtar <code>(email, game_title)</code> ve <code>tester_name</code> yalnızca <code>email</code>'e bağlı. Hangi kural bozuluyor?</summary>

İkinci normal form: kısmi bağımlılık. Çözüm, sütunu anahtarın o parçasıyla birlikte kendi tablosuna taşımak.
</details>

<details>
<summary>2. <code>testers</code> (anahtar <code>email</code>) tablosunda para birimi ülkeye, ülke de email'e bağlı. Hangi kural bozuluyor?</summary>

Üçüncü normal form: geçişli bağımlılık. Para birimi anahtara yalnızca ülke üzerinden ulaşıyor, bu yüzden aynı ülkeden gelen her test oyuncusu onu tekrarlıyor.
</details>

<details>
<summary>3. Bir tabloyu böldükten sonra parçaları geri birleştirmek ne vermeli?</summary>

Tam olarak orijinal satırları. İyi bir bölme kayıpsızdır: hiçbir şey kaybolmaz, hiçbir şey uydurulmaz. 4. Adım bunu eşleşmeleri sayarak kanıtladı.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Ingrid:** 11. Gündeki `timesheet` de adları ve katları tekrarlıyor. Aynısını ona da yapabilir misin?

Önce bütün adımları çalıştır, sonra `timesheet` tablosunu böl (anahtar `(employee_id, game_title)`):

1. `department_name` birincil anahtarlı `timesheet_departments (department_name, floor)` oluştur.
2. `employee_id` birincil anahtarlı, `timesheet_departments`'ı gösteren `timesheet_people (employee_id, employee_name, department_name)` oluştur.
3. `(employee_id, game_title)` birincil anahtarlı, `timesheet_people`'ı gösteren `timesheet_hours (employee_id, game_title, hours_per_week)` oluştur.
4. Üç tabloya bak. Stüdyonun veritabanında sana bir şey hatırlatıyorlar mı?

<details>
<summary>İpuçları</summary>

1. ```
   CREATE TABLE timesheet_departments AS
   SELECT DISTINCT department_name, floor FROM timesheet;
   ALTER TABLE timesheet_departments ADD PRIMARY KEY (department_name);
   ```
2. ```
   CREATE TABLE timesheet_people AS
   SELECT DISTINCT employee_id, employee_name, department_name FROM timesheet;
   ALTER TABLE timesheet_people
       ADD PRIMARY KEY (employee_id),
       ADD FOREIGN KEY (department_name) REFERENCES timesheet_departments (department_name);
   ```
3. ```
   CREATE TABLE timesheet_hours AS
   SELECT employee_id, game_title, hours_per_week FROM timesheet;
   ALTER TABLE timesheet_hours
       ADD PRIMARY KEY (employee_id, game_title),
       ADD FOREIGN KEY (employee_id) REFERENCES timesheet_people (employee_id);
   ```
4. `departments`, `employees` ve `assignments`: neredeyse satır satır aynı. 1. Haftada el yordamıyla, 10. Günde bir tarifle tasarladığımız stüdyonun gerçek tabloları zaten üçüncü normal formdaydı. Şimdi *neden* olduğunu biliyorsun.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day13-second-and-third-normal-form/01_find_the_dependencies.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day13-second-and-third-normal-form/01_find_the_dependencies.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `05_…`'e kadar tekrar et. (Önce 1'den 12'ye kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** ikinci normal form (2NF) · kısmi bağımlılık · üçüncü normal form (3NF) · geçişli bağımlılık · kayıpsız ayrıştırma

**Sıradaki:** 14. Gün — BCNF, 4NF ve UPSERT, ve ikinci işe alım dalgası.
