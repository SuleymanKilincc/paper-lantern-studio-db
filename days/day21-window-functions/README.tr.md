# 21. Gün — 🔥 3. işe alım dalgası: window fonksiyonları ve yarına rapor

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** **window fonksiyonlarının** her satırı koruyarak bir satır grubu üzerinde nasıl hesap yaptığını: `OVER`, `PARTITION BY`, `rank`, `dense_rank`, `row_number`, biriken toplamlar ve `lag`. Üstelik 3. Haftanın tamamını zaman baskısı altında kullanacaksın.

**Bugünkü kod:** sekiz adım ve bilerek yaşanan üç hata.

---

## 🔁 14., 17., 18. ve 20. Günleri hatırla

- 14. Gün: birleştirme satırları sessizce atar; her aktarımdan sonra say.
- 17. Gün: koşul `ON`'da olursa boş departmanlar kalır; aynı koşul `WHERE`'de olursa kaybolurlar.
- 18. Gün: `GROUP BY` birçok satırı grup başına tek satıra indirir.
- 20. Gün: `WITH` bir sorguya ad verir; başka bir sorgu onun sonucunu süzebilir.

---

## 📖 Hikâye

Mart sonu. Yayıncı üç aylık raporu istiyor ve aynı çeyrekte sekiz yeni kişi işe başlıyor.

> **Marek:** İyi haber: sekiz yeni arkadaş! Kötü haber: yayıncı üç aylık raporu yarına istiyor. Kim, hangi departmana katıldı ve maaşları nasıl kıyaslanıyor?
>
> **Emre:** Önce yeni gelenler veritabanına girecek. Sonra rapor.
>
> **Priya:** Aktarımdan sonra da sayın. Nedenini biliyorsunuz.
>
> **Hana:** Her kişinin kendi satırını *ve* yanında departmanının sayısını görmek istiyorum. `GROUP BY` bunu yapabilir mi?
>
> **Emre:** Hayır. `GROUP BY` insanları tek satıra katlar. Bize gruba bakan ama satırlara dokunmayan bir şey lazım.

---

## 🧠 Window: gruba bak, satırı koru

![GROUP BY grup başına bir satır döndürür; OVER her satırı korur](window-vs-group.tr.svg)

**Window fonksiyonu** `OVER (…)` ile yazılır. İçinde:

- `PARTITION BY` **hangi satırların birlikte olduğunu** söyler (grup gibi, ama hiçbir şey katlanmaz);
- `ORDER BY` satırların **hangi sırada** durduğunu söyler; sıralama, biriken toplam ve `lag` için önemlidir.

---

## 🛠️ Adımlar

### 1. Adım — yeni unvanlar

```sql
-- file: 01_new_jobs.sql
-- Day 21 / step 1: hiring wave 3 brings three job titles the studio did not have
INSERT INTO jobs (job_title)
VALUES ('Data Analyst'), ('Database Engineer'), ('Marketing Specialist')
ON CONFLICT (job_title) DO NOTHING;

SELECT job_title FROM jobs ORDER BY job_title;
```

- 14. Günün `ON CONFLICT DO NOTHING`'i: bunu iki kez çalıştırmak hiçbir şey eklemez.

### 2. Adım — işe alım dalgası

```sql
-- file: 02_hiring_wave.sql
-- Day 21 / step 2: eight newcomers, written with names and turned into ids by joins
WITH newcomers (full_name, hired_on, department_name, job_title, manager_name, salary) AS (
    VALUES
        ('Omar Haddad',    DATE '2027-02-01', 'Finance',     'Accountant',           'Ingrid Johansson', 4000),
        ('Zeynep Sahin',   DATE '2027-02-01', 'Production',  'Data Analyst',         'Amara Okafor',     3600),
        ('Nadia Rossi',    DATE '2027-02-08', 'Marketing',   'Marketing Specialist', 'Emre Aksoy',       3000),
        ('Burak Celik',    DATE '2027-02-15', 'Programming', 'Database Engineer',    'Emre Aksoy',       4400),
        ('Arjun Mehta',    DATE '2027-03-01', 'Programming', 'Programmer',           'Mateus Silva',     3000),
        ('Elena Popescu',  DATE '2027-03-01', 'Art',         'Artist',               'Hana Kim',         3300),
        ('Kofi Mensah',    DATE '2027-03-15', 'Audio',       'Sound Designer',       'Lucas Moreau',     3100),
        ('Sara Lindqvist', DATE '2027-03-15', 'QA',          'QA Tester',            'Priya Raman',      2300)
)
INSERT INTO employees (full_name, hired_on, department_id, job_id, manager_id, salary, work_email)
SELECT n.full_name, n.hired_on, d.department_id, j.job_id, m.employee_id, n.salary,
       lower(replace(n.full_name, ' ', '.')) || '@paperlantern.example'
FROM newcomers   AS n
JOIN departments AS d ON d.department_name = n.department_name
JOIN jobs        AS j ON j.job_title       = n.job_title
JOIN employees   AS m ON m.full_name       = n.manager_name
ORDER BY n.hired_on, n.full_name;

-- a join drops rows without a word (Day 14), so count: 15 before + 8 = 23
SELECT count(*) AS people, count(salary) AS known_salaries FROM employees;
```

- Liste İK'nın söyleyeceği gibi yazılmış: **isimlerle**. Birleştirmeler isimleri id'ye çevirir; kimse departman numarasını elle yazmaz.
- Son sorgu kontrol: 15 + 8 = **23**. Tek bir isim yanlış yazılsaydı, iç birleştirme o kişiyi hiç hata vermeden atardı.

> **Zeynep:** Merhaba! Ben Zeynep, yeni veri analisti. Bu tablo için daha şimdiden bir sorum var.
>
> **Priya:** Buraya uyum sağlayacaksın.

### 3. Adım — departman başına yeni gelenler

```sql
-- file: 03_newcomers_per_department.sql
-- Day 21 / step 3: who joined in the first quarter of 2027, department by department?
SELECT d.department_name,
       count(e.employee_id) AS newcomers
FROM departments AS d
LEFT JOIN employees AS e
       ON e.department_id = d.department_id
      AND e.hired_on >= DATE '2027-01-01'
      AND e.hired_on <  DATE '2027-04-01'
GROUP BY d.department_name
ORDER BY newcomers DESC, d.department_name;
```

- Çeyrek `>= '2027-01-01'` ve `< '2027-04-01'` diye yazıldı: başlangıç dahil, sonraki çeyreğin ilk günü değil.
- Tarihler `ON`'da, bu yüzden **Game Design** 0 ile **kalıyor**. `WHERE`'de olsaydı kaybolurdu.

### 4. Adım — satırları koru

```sql
-- file: 04_keep_the_rows.sql
-- Day 21 / step 4: OVER computes over a group of rows without folding them into one
SELECT e.full_name,
       d.department_name,
       e.salary,
       count(*)      OVER (PARTITION BY e.department_id) AS people_in_department,
       max(e.salary) OVER (PARTITION BY e.department_id) AS top_salary_there
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE d.department_name IN ('Art', 'Programming')
ORDER BY d.department_name, e.full_name;
```

- Dokuz kişi, dokuz satır. `count(*) OVER (PARTITION BY e.department_id)` her kişinin yanına departmanın büyüklüğünü yazar.
- `max(e.salary) OVER (…)` aynısını en yüksek **bilinen** maaşla yapar.

### 5. Adım — sıralama ve eşitlikler

```sql
-- file: 05_rank.sql
-- Day 21 / step 5: three ways to number rows, and what each does with a tie
SELECT d.department_name,
       e.full_name,
       e.salary,
       row_number() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC, e.full_name) AS row_no,
       rank()       OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS rank,
       dense_rank() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS dense_rank
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE d.department_name IN ('Art', 'QA')
ORDER BY d.department_name, e.salary DESC, e.full_name;
```

- `row_number` her satıra ayrı bir numara verir; eşitlikte bir eşitlik bozucu gerekir (burada isim).
- `rank` eşit satırlara aynı numarayı verir, sonra **atlar**: 2, 2, 4.
- `dense_rank` eşit satırlara aynı numarayı verir ve **atlamaz**: 2, 2, 3.
- Art'a bak: maaşı olmadığı halde Hana "1 numara". `DESC`, NULL'ı başa koyar. 8. Adım bunu düzeltiyor.

### 6. Adım — biriken toplamlar

```sql
-- file: 06_running_total.sql
-- Day 21 / step 6: running totals

-- the quarterly report: hires per month, and the total so far
SELECT to_char(hired_on, 'YYYY-MM') AS month,
       count(*)                     AS hired,
       sum(count(*)) OVER (ORDER BY to_char(hired_on, 'YYYY-MM')) AS hired_so_far
FROM employees
WHERE hired_on >= DATE '2027-01-01' AND hired_on < DATE '2027-04-01'
GROUP BY to_char(hired_on, 'YYYY-MM')
ORDER BY month;

-- a surprise: rows with the same date are "peers" and get the same running count
SELECT full_name,
       hired_on,
       count(*) OVER (ORDER BY hired_on)              AS counted_by_date,
       count(*) OVER (ORDER BY hired_on, employee_id) AS counted_one_by_one
FROM employees
WHERE hired_on >= DATE '2027-01-01' AND hired_on < DATE '2027-02-01'
ORDER BY hired_on, employee_id;
```

- `sum(count(*)) OVER (ORDER BY …)` aylık sayıları ilk aydan bulunulan aya kadar toplar: 4, 8, 12.
- İkinci sorgu bir sürpriz gösteriyor. Yalnızca `ORDER BY hired_on` yazınca **aynı gün** işe girenler *eş* (peer) sayılır: her biri o günün tamamının sayısını alır (2, 2, 4, 4). Tek tek saymak için bir eşitlik bozucu ekle.

### 7. Adım — `lag`: bir önceki satır

```sql
-- file: 07_lag.sql
-- Day 21 / step 7: LAG looks at the previous row; here, days between one hire and the next
SELECT full_name,
       hired_on,
       lag(full_name) OVER (ORDER BY hired_on, full_name) AS previous_hire,
       hired_on - lag(hired_on) OVER (ORDER BY hired_on, full_name) AS days_since_previous
FROM employees
WHERE hired_on >= DATE '2027-01-01'
ORDER BY hired_on, full_name;
```

- `lag(x)`, window sırasındaki önceki satırın `x` değerini döndürür; ilk satırın öncesi yoktur, NULL alır. `lead` sonraki satıra bakar.
- İki tarihi çıkarmak gün sayısı verir.

### 8. Adım — departmanın en yüksek maaşlısı

```sql
-- file: 08_top_per_department.sql
-- Day 21 / step 8: the best paid person of each department (a window result is filtered one level up)

-- the naive version: NULL sorts first in DESC, so people with no salary "win"
WITH ranked AS (
    SELECT d.department_name, e.full_name, e.salary,
           rank() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS place
    FROM employees AS e
    JOIN departments AS d ON d.department_id = e.department_id
)
SELECT department_name, full_name, salary
FROM ranked
WHERE place = 1
ORDER BY department_name, full_name;

-- the honest version
WITH ranked AS (
    SELECT d.department_name, e.full_name, e.salary,
           rank() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC NULLS LAST) AS place
    FROM employees AS e
    JOIN departments AS d ON d.department_id = e.department_id
)
SELECT department_name, full_name, salary
FROM ranked
WHERE place = 1
ORDER BY department_name, full_name;
```

- Window fonksiyonu `WHERE`'den **sonra** hesaplanır; bu yüzden CTE içinde hesaplayıp bir üst katta süzüyoruz.
- İlk cevaba göre Art, Game Design ve Programming'in en çok kazananları tam da **maaşı olmayanlar**. `NULLS LAST` gerçek cevabı verir.
- Art ve Audio'nun ikişer birincisi var: `rank` eşitlikleri korur. Rapor tam bir kişi göstermek zorundaysa `row_number` kullan ve eşitlik bozucuyu açıkça seç.

---

## 🚫 Başarısız olan üç sorgu *(bilerek)*

`WHERE` içinde window fonksiyonu:

```sql
SELECT full_name
FROM employees
WHERE rank() OVER (ORDER BY salary DESC) <= 3;
```

- *window functions are not allowed in WHERE*. Window, satırlar seçildikten sonra hesaplanır. 8. Adımdaki gibi CTE kullan.

Window'suz bir sıralama fonksiyonu:

```sql
SELECT full_name, rank() FROM employees;
```

- *window function rank requires an OVER clause*. "Kimlerin arasında, hangi sırayla" söylenmeden sıra numarasının anlamı yok.

Grubu tek satırla karıştırmak:

```sql
SELECT d.department_name, e.full_name, count(*) OVER (PARTITION BY e.department_id)
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
GROUP BY d.department_name;
```

- `OVER` gruplamaz. `GROUP BY` yazdığın anda 18. Günün kuralı geri döner: her sütun ya gruplanmalı ya toplanmalı. `GROUP BY`'ı kaldır.

---

## 🔍 Bir şey eksik — bilerek

Rapor yetişti. Sonra Ingrid diyor ki: "Pazarlamada artık yeni insanlar var. Programming'in bütçesinden Marketing'e 10 000 aktarın." İki güncelleme. Bilgisayar ikisinin **arasında** durursa ne olur? Para bir departmandan çıkar ve diğerine hiç ulaşmaz. Bu **22. Gün**: transaction'lar. **4. Hafta başlıyor.**

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. <code>GROUP BY</code> ile <code>PARTITION BY</code> arasındaki fark nedir?</summary>

`GROUP BY` grup başına bir satır döndürür. `PARTITION BY` yalnızca hangi satırların birlikte olduğunu söyler; her satır kalır.
</details>

<details>
<summary>2. İki kişi ikinci en yüksek maaşı paylaşıyor. Sonraki kişi <code>rank</code> ile, <code>dense_rank</code> ile hangi numarayı alır?</summary>

`rank` ile 4 (atlar), `dense_rank` ile 3 (atlamaz).
</details>

<details>
<summary>3. Window fonksiyonu neden <code>WHERE</code>'de kullanılamaz?</summary>

Önce `WHERE` satırları seçer; window sonradan seçilen satırlar üzerinde hesaplanır. CTE ya da alt sorguda hesaplayıp dışarıda süz.
</details>

<details>
<summary>4. <code>count(*) OVER (ORDER BY hired_on)</code> ile aynı gün işe giren iki kişi de 2 görüyor. Neden?</summary>

`ORDER BY`'da aynı değere sahip satırlar eştir ve biriken sonuç tüm eşleri içerir. Bir eşitlik bozucu sütun ekle.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Ingrid:** Rapora her maaşın departmanındaki en yüksekle karşılaştırmasını da istiyorum: kişinin sırası ve zirveye ne kadar kaldığı.

Önce bütün adımları çalıştır, sonra:

1. `department_name`, `full_name`, `salary`, `place` ve `below_top` sütunlarıyla bir `pay_ranking` tablosu oluştur.
2. Yalnızca maaşı bilinenleri al.
3. `place` departman içindeki sıradır; en yüksek maaş = 1, eşitler aynı sırayı paylaşır ve sıra atlanmaz. `below_top`, departmanın en yüksek maaşı eksi kişinin maaşıdır.

<details>
<summary>İpuçları</summary>

1. `CREATE TABLE pay_ranking AS SELECT … FROM employees JOIN departments …`
2. `WHERE e.salary IS NOT NULL`.
3. "Sıra atlanmaz" üç sıralama fonksiyonundan birini işaret ediyor. `below_top` için `max(e.salary) OVER (PARTITION BY e.department_id) - e.salary`.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day21-window-functions/01_new_jobs.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day21-window-functions/01_new_jobs.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `08_…`'e kadar tekrar et. (Önce 1'den 20'ye kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** window fonksiyonu · `OVER` · `PARTITION BY` · `row_number` · `rank` · `dense_rank` · biriken toplam · eşler (peers) · `lag` / `lead`

**Sıradaki:** 22. Gün — transaction ve ACID: ya hepsi ya hiçbiri.
