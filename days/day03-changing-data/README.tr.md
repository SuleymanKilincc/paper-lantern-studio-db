# 3. Gün — Veriyi değiştirmek: INSERT, UPDATE, DELETE

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** satırları değiştiren üç fiil (`INSERT`, `UPDATE`, `DELETE`) ve her şeyden önemli alışkanlık: `WHERE`'i unutursan ne olur.

**Bugünkü kod:** sekiz kısa adım. Felaketler bir **uygulama kopyasında** yaşanır, gerçek hiçbir şeye zarar gelmez.

---

## 🔁 2. Günü hatırla

- Her sütunun bir tipi vardır ve **NULL** *bilinmiyor* demektir.
- Bir bütçeyi dikkatle yazdığımız `UPDATE … WHERE …` ile değiştirdik.

Bugün satırları değiştiren her şeyle ve bunu güvenle nasıl yapacağımızla tanışıyoruz.

---

## 📖 Hikâye

Stüdyo büyüyor: **QA**, **Marketing** ve **Finance** katılıyor. Satırlar eklenecek, değiştirilecek ve silinecek.

> **Emre:** Üç yeni departman. Bir tabloda hücrelerin üstüne yazardın. Veritabanı bize bunun yerine üç fiil veriyor: `INSERT`, `UPDATE` ve `DELETE`.
>
> **Hana:** Bir tuzağı var mı?
>
> **Emre:** Tek kural: gerçek veriyi değiştirmeden önce bir kopyada alıştırma yaparız.
>
> **Marek:** Benim kopyaya ihtiyacım yok. `WHERE`'i her zaman yazarım.
>
> **Emre:** Göreceğiz.

---

## 🧱 Üç fiil

| Fiil | Ne yapar | Biçimi |
|------|----------|--------|
| `INSERT` | yeni satır ekler | `INSERT INTO tablo (sütunlar) VALUES (…)` |
| `UPDATE` | var olan satırlardaki değerleri değiştirir | `UPDATE tablo SET sütun = değer WHERE …` |
| `DELETE` | satırları siler | `DELETE FROM tablo WHERE …` |

`SELECT` (okuma) ile birlikte **CRUD** diye bilinirler: Create, Read, Update, Delete.

**Aklında tutacağın kural:** `UPDATE` ve `DELETE`, **`WHERE`'e uyan her satıra** işler, `WHERE` yoksa **tablonun her satırına**.
*Herkese yanıtla* düğmesini düşün: bir kişiye giden mesaj bütün şirkete gider.

---

## 🛠️ Kuralım

Adımları sırayla çalıştır (web sitesinde **Çalıştır** ya da **Tüm adımları çalıştır**) ve **Veritabanı paneline** bak: yeni satırlar yeşil, değişen hücreler sarı, silinen satırlar kırmızı yanar.

### 1. Adım — tek satır INSERT

```sql
-- file: 01_insert_one.sql
-- Day 3 / step 1: INSERT one row, naming the columns (QA's budget is not decided yet)
INSERT INTO departments (department_name, floor)
VALUES ('QA', 2);

SELECT * FROM departments;
```

- `INSERT INTO departments (department_name, floor)` doldurduğumuz sütunları adlandırır, `VALUES ('QA', 2)` değerleri **aynı sırayla** verir.
- `budget`'i dışarıda bıraktık, yani QA'nın bütçesi **NULL**: bilinmiyor, henüz karar verilmedi (2. Gün).

### 2. Adım — birden çok satır

```sql
-- file: 02_insert_several.sql
-- Day 3 / step 2: several rows in one INSERT
INSERT INTO departments (department_name, floor, budget) VALUES
    ('Marketing', 1, 90000.00),
    ('Finance',   1, 60000.00);

SELECT * FROM departments;
```

- Tek `INSERT`, iki satır: satırları virgülle ayır.
- Komut `INSERT 0 2` yazdırır; sondaki sayı kaç satır eklendiğidir.

### 3. Adım — WHERE'li UPDATE

```sql
-- file: 03_update_with_where.sql
-- Day 3 / step 3: UPDATE with a WHERE, and RETURNING to see exactly what changed
UPDATE departments
SET budget = 80000.00
WHERE department_name = 'QA'
RETURNING *;
```

- `SET budget = 80000.00` neyin değişeceği, `WHERE department_name = 'QA'` ise **hangi satırların**.
- `RETURNING *` PostgreSQL'e özgü bir artı: az önce değişen satırları yazdırır, yani yaptığını *görürsün*.
- Veritabanının yazdırdığı sayıya bak: **`UPDATE 1`**. Bir satır, tam istediğimiz gibi. **O sayıyı her zaman oku.**

### 4. Adım — bir uygulama kopyası

```sql
-- file: 04_practice_copy.sql
-- Day 3 / step 4: a practice copy, so mistakes are safe
CREATE TABLE departments_practice AS
SELECT * FROM departments;

SELECT count(*) AS rows_in_the_copy FROM departments_practice;
```

- `CREATE TABLE … AS SELECT …` bir sorgunun sonucundan yeni bir tablo kurar: burada `departments`'ın tam bir kopyası, adı `departments_practice`.
- Bundan sonra bozacağımız her şeyi **burada** bozacağız.

### 5. Adım — felaket

> **Marek:** Marketing'in bütçesini şimdilik sıfıra çekeyim. *(yazıyor)* `UPDATE departments_practice SET budget = 0;`
>
> **Hana:** Marek… neden *her* bütçe sıfır?
>
> **Marek:** …`WHERE`'i unuttum.
>
> **Emre:** Gerçek tabloda bu çok kötü bir pazartesi olurdu. Veritabanının yazdırdığına bak: `UPDATE 7`. Yedi satır değişti. Sen birini istiyordun.

```sql
-- file: 05_update_without_where.sql
-- Day 3 / step 5: the disaster: an UPDATE with no WHERE (on the practice copy)
UPDATE departments_practice SET budget = 0;

SELECT * FROM departments_practice;
```

- `WHERE` yok, bu yüzden **7 satırın hepsi** değişti. Panele bak: `budget` sütununun her hücresi yanıyor.
- Gerçek `departments` tablosuna dokunulmadı. Kopyanın bütün amacı bu.

### 6. Adım — DELETE

```sql
-- file: 06_delete.sql
-- Day 3 / step 6: DELETE with a WHERE, and without one (still on the practice copy)
DELETE FROM departments_practice WHERE department_name = 'Marketing';
SELECT count(*) AS rows_left FROM departments_practice;

DELETE FROM departments_practice;
SELECT count(*) AS rows_left FROM departments_practice;
```

- `DELETE FROM … WHERE …` yalnızca uyan satırları siler: `DELETE 1` ve 6 satır kalır.
- `WHERE`'siz `DELETE FROM departments_practice;` bütün tabloyu boşaltır: `DELETE 6` ve 0 satır kalır. Aynı kural, daha büyük hasar.

### 7. Adım — güvenlik ağı

```sql
-- file: 07_safety_net.sql
-- Day 3 / step 7: a safety net: try the change, look at it, then undo it
BEGIN;
UPDATE departments SET floor = 1;
SELECT department_name, floor FROM departments;
ROLLBACK;

SELECT department_name, floor FROM departments;
```

- Bu sefer hata **gerçek** tabloda ve zararsız.
- `BEGIN` bir *taslak* açar: henüz hiçbir şey kesin değil. `UPDATE` 7 katın hepsini değiştirir ve taslağın içindeki `SELECT` bunu gösterir.
- `ROLLBACK` taslağı çöpe atar ve son `SELECT` bunu kanıtlar: katlar eskisi gibi. (`COMMIT` değişiklikleri tutardı. **22. Gün** tamamen bununla ilgili.)

### 8. Adım — temizlik

```sql
-- file: 08_cleanup.sql
-- Day 3 / step 8: clean up the practice copy
DROP TABLE departments_practice;
```

---

## 🛡️ Pazartesileri kurtaran dört alışkanlık

1. **Sayıyı oku.** Bir satır isterken `UPDATE 1`. `UPDATE 7` durman demek.
2. **Önce SELECT.** Bir `UPDATE` ya da `DELETE` yazmadan önce aynı `WHERE` ile `SELECT * FROM departments WHERE …` çalıştır.
3. **Kopyada alıştırma yap**, ya da değişiklik büyükse `BEGIN … ROLLBACK` içinde dene.
4. Hangi satırları değiştirdiğini tam görmek için **`RETURNING` kullan**.

---

## 🔍 Bir şey eksik — bilerek

`WHERE department_name = 'Art'`, Art'ı **adından** bulur. 1. Günün meydan okumasındaki gibi iki departmanın adı aynı olsaydı? Tek bir `UPDATE` **ikisini birden** değiştirirdi ve hiçbir şey onları birbirinden ayıramazdı. **4. Gün** her satıra kendine ait bir kimlik veriyor.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. <code>UPDATE departments SET budget = 0;</code> ne yapar?</summary>

`WHERE` olmadığı için **her satırın** bütçesini 0 yapar.
</details>

<details>
<summary>2. Bir satırı değiştirmek istedin ama veritabanı <code>UPDATE 7</code> yazdırıyor. Şimdi ne yapmalı?</summary>

Dur ve `WHERE`'i kontrol et. `BEGIN` içindeysen `ROLLBACK` geri alır. Sayı, aldığın ilk uyarıdır.
</details>

<details>
<summary>3. Hangi komut yeni bir satır ekler?</summary>

`INSERT`. `UPDATE` var olanları değiştirir, `DELETE` siler, `SELECT` yalnızca okur.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

1. 1. katta, **40000.00** bütçeli bir **Support** departmanı ekle; üç sütunu da adlandıran tek bir `INSERT` ile.
2. Marketing **2. kata** taşınıyor. Güncelle ve veritabanının yazdırdığı sayıya bak.
3. Finance kapanıyor. `WHERE` ile sil ve veritabanının yazdırdığı sayıya bak.
4. Çalıştırmadan: `DELETE FROM departments WHERE budget IS NULL;` şu an hangi satırları siler? Tahminini önce aynı `WHERE`'i kullanan bir `SELECT` ile kontrol et.

Bir şeyi mi bozdun? **Sıfırla** veritabanını günün başına döndürür.

<details>
<summary>İpuçları</summary>

1. `INSERT INTO departments (department_name, floor, budget) VALUES ('Support', 1, 40000.00);`
2. `UPDATE departments SET floor = 2 WHERE department_name = 'Marketing';` `UPDATE 1` yazdırmalı.
3. `DELETE FROM departments WHERE department_name = 'Finance';` `DELETE 1` yazdırmalı.
4. Yalnızca **Audio**: bütçesi hâlâ NULL. `budget IS NULL`, asla `= NULL` değil (2. Gün).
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day03-changing-data/01_insert_one.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day03-changing-data/01_insert_one.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `08_…`'e kadar tekrar et. (Önce 1. ve 2. Günlerin dosyalarını çalıştır: bugün onların tablosunun üzerine kuruluyor.)
</details>

---

**Sözlük:** `INSERT` · `UPDATE` · `DELETE` · `WHERE` · satır sayısı (`UPDATE 7`) · `RETURNING` · `CREATE TABLE … AS` · `BEGIN` · `ROLLBACK` · CRUD

**Sıradaki:** 4. Gün — birincil anahtar ve `IDENTITY`: satırları birbirinden ayırmak.
