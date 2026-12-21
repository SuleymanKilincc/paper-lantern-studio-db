# 18. Gün — GROUP BY ve HAVING: departman başına kişi sayısı ve maaş toplamı

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** `GROUP BY` ile birçok satırı **her grup için tek satıra** indirmeyi, `COUNT(*)` ile `COUNT(sütun)` arasındaki farkı, `SUM` ve `AVG` fonksiyonlarının `NULL` karşısındaki davranışını ve `HAVING` ile bütün grupların nasıl süzlendiğini.

**Bugünkü kod:** beş adım ve bilerek yapılan üç hata.

---

## 🔁 6., 15. ve 17. Günleri hatırla

- 6. Gün: unvan başına kişi sayısını bir kez saymıştın. Bu, `GROUP BY`'ya ilk bakıştı; bugün onu düzgünce kullanıyoruz.
- 15. Gün: `NULL` **bilinmiyor** demektir, sıfır değil. `COALESCE` onun yerine bir şey koyabilir ama bilinmeyeni sıfır saymak toplamları ve ortalamaları değiştirir.
- 17. Gün: `LEFT JOIN`, eşi olmayan satırları tutar; örneğin çalışanı olmayan bir departmanı.

---

## 📖 Hikâye

Sıradaki işe alım dalgası yaklaşıyor ve Ingrid rakamları daha o başlamadan görmek istiyor.

> **Ingrid:** Bana her departman için tek satır lazım: kaç kişi çalışıyor ve aylık maliyeti ne kadar?
>
> **Marek:** Kolay iş. Herkesi listeler, hesap makinesiyle toplarız.
>
> **Hana:** Ben bunu *tek bir tabloda* görmek istiyorum. Her departman için bir satır.
>
> **Emre:** O zaman tek tek satırları bırakıyoruz. İnsanları `GROUP BY` ile gruplara ayırıp hesabı veritabanına yaptırıyoruz.
>
> **Priya:** Peki Marketing? Orada kimse çalışmıyor. Geçen sefer bir birleştirme onu sessizce kaybetmişti.
>
> **Ingrid:** Bir de kurucuların henüz maaşı yok. Bilinmeyen maaş sıfır değildir.

---

## 🧠 Birçok satır, her grup için tek satır olur

![Departmana göre gruplanmış satırlar ve her grup için tek özet satırı](group-by.tr.svg)

Bir **toplama fonksiyonu** birçok değeri alıp tek bir değer döndürür: `count(*)`, `count(sütun)`, `sum(sütun)`, `avg(sütun)`, `min(sütun)`, `max(sütun)`.

`GROUP BY` olmadan bir toplama fonksiyonu **bütün tabloyu** tek satıra indirir. `GROUP BY department_name` yazınca PostgreSQL her departman için bir grup kurar ve toplamayı **her grup için ayrı ayrı** hesaplar.

Sıra önemlidir: `WHERE` tek satırları gruplamadan **önce** süzer, sonra `GROUP BY` grupları kurar, ardından `HAVING` bütün grupları süzer.

---

## 🛠️ Adımlar

### 1. Adım — her departman için bir satır

```sql
-- file: 01_group_by.sql
-- Day 18 / step 1: GROUP BY turns many rows into one row per group

-- how many people work in each department? (one result row per department)
SELECT d.department_name, count(*) AS people
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
GROUP BY d.department_name
ORDER BY d.department_name;

-- the same idea inside one table: how many people hold each job?
SELECT j.job_title, count(*) AS people
FROM employees AS e
JOIN jobs AS j ON j.job_id = e.job_id
GROUP BY j.job_title
ORDER BY j.job_title;
```

- `GROUP BY d.department_name`, aynı departmandaki insanları tek grupta toplar ve o grup için tek satır döndürür.
- İlk sonuç on beş değil, **yedi** satırdır. Her sayı, o grubun içindeki çalışan satırı sayısıdır.
- İkinci sorgu tek bir tablonun içinde gruplar: her unvan için bir satır. 6. Gün'de gördüğün fikrin aynısı.

### 2. Adım — `COUNT(*)` mı, `COUNT(sütun)` mu?

```sql
-- file: 02_count_star_vs_column.sql
-- Day 18 / step 2: count(*) counts rows; count(column) counts known values only

-- start from departments and keep the empty ones with LEFT JOIN (Day 17)
SELECT d.department_name,
       count(*)            AS rows_after_join,
       count(e.employee_id) AS people,
       count(e.salary)     AS known_salaries
FROM departments AS d
LEFT JOIN employees AS e ON e.department_id = d.department_id
GROUP BY d.department_name
ORDER BY d.department_name;
```

- `departments` tablosundan başlayıp `LEFT JOIN` kullanıyoruz; böylece orada kimse çalışmasa da **Marketing kalıyor**.
- Marketing'de `rows_after_join = 1` olur, çünkü left join çalışan sütunları `NULL` olan tek bir satır üretir. `COUNT(*)` bu satırı sayar; `COUNT(e.employee_id)` ise `NULL` anahtarı görür ve **0** döndürür. Dış birleştirmeden sonra insan saymak için `COUNT(e.employee_id)` kullan.
- `COUNT(e.salary)` yalnızca **bilinen** maaşları sayar. Game Design'da iki kişi ama tek bilinen maaş vardır; ilk üç sütun bu farkı hemen gösterir.

### 3. Adım — toplamlar, ortalamalar ve NULL

```sql
-- file: 03_sum_avg_and_nulls.sql
-- Day 18 / step 3: sums and averages ignore NULL; count(salary) tells us how many values were used

SELECT d.department_name,
       count(e.employee_id)                       AS people,
       count(e.salary)                            AS known_salaries,
       count(e.employee_id) - count(e.salary)     AS unknown_salaries,
       sum(e.salary)                              AS known_payroll,
       round(avg(e.salary), 2)                    AS average_known,
       min(e.salary)                              AS lowest_known,
       max(e.salary)                              AS highest_known
FROM departments AS d
LEFT JOIN employees AS e ON e.department_id = d.department_id
GROUP BY d.department_name
ORDER BY d.department_name;
```

- `SUM`, `AVG`, `MIN` ve `MAX` **NULL'ı yok sayar**. Yalnızca bilinen maaşları kullanırlar; `count(e.salary)` hesaba kaç değerin girdiğini söyler.
- Game Design: iki kişi, tek bilinen maaş; bu yüzden `known_payroll = 4200`, `average_known = 4200.00`. Marek için bir değer uydurulmaz.
- Marketing'de çalışan yoktur, bu yüzden `SUM` sonucu **NULL**'dır, 0 değil. Tek maaşın bile bilinmediği bir grup için de durum aynıdır.
- Programming'de üç kişi ama iki bilinen maaş var: `3000 + 2800 = 5800`, ortalama ise `5800 / 2 = 2900`; `5800 / 3` değil.
- Bütün stüdyoda: 15 kişi, 12 bilinen maaş, 3 bilinmeyen ve **bilinen** maaş toplamı `39300`. Kalan `3` maaş eksiktir, sıfır değildir.

### 4. Adım — `WHERE` gruplardan önce, `HAVING` sonra

```sql
-- file: 04_where_before_having.sql
-- Day 18 / step 4: WHERE filters rows before grouping; HAVING filters whole groups after it

-- groups with at least three people (HAVING sees the result of count)
SELECT d.department_name, count(e.employee_id) AS people
FROM departments AS d
LEFT JOIN employees AS e ON e.department_id = d.department_id
GROUP BY d.department_name
HAVING count(e.employee_id) >= 3
ORDER BY people DESC, d.department_name;

-- both clauses together: first keep only known salaries, then keep groups paid 6000 or more
SELECT d.department_name,
       count(*)        AS paid_people,
       sum(e.salary)   AS known_payroll
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE e.salary IS NOT NULL
GROUP BY d.department_name
HAVING sum(e.salary) >= 6000
ORDER BY known_payroll DESC, d.department_name;
```

- İlk sorgu önce gruplar, sonra `HAVING count(e.employee_id) >= 3` diye sorar: QA (4), Art (3) ve Programming (3) kalır.
- İkinci sorgu iki koşulu birlikte kullanır. `WHERE e.salary IS NOT NULL`, üç bilinmeyen maaşı gruplamadan **önce** atar; böylece `count(*)` yalnızca maaşı bilinen kişileri sayar.
- Ardından `HAVING sum(e.salary) >= 6000`, bilinen maaş toplamı 6000'e ulaşan bütün departmanları tutar: QA (`10600`) ve Art (`6200`). Programming (`5800`) dışarıda kalır.
- `WHERE count(*) > 2` yazamazsın: o anda gruplar henüz yoktur. Toplama fonksiyonuna bağlı koşullar `HAVING` içine yazılır.

### 5. Adım — iki sütunla gruplama

```sql
-- file: 05_group_by_two_columns.sql
-- Day 18 / step 5: group by a combination of columns: one row per department and job title
SELECT d.department_name, j.job_title, count(*) AS people
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
JOIN jobs        AS j ON j.job_id        = e.job_id
GROUP BY d.department_name, j.job_title
ORDER BY d.department_name, j.job_title;
```

- Artık bir grup, departman ve unvanın bir **kombinasyonudur**: gerçekten ortaya çıkan her ikili için tek satır.
- Dokuz satır vardır. Game Design iki kez görünür, çünkü orada bir Game Designer ve bir Programmer var; QA iki kez görünür (QA Lead ve QA Tester); Programming'de üç Programmer vardır.
- `SELECT` içindeki her sütun ya `GROUP BY` içinde olmalı ya da bir toplama fonksiyonunun içinde kullanılmalıdır. Aşağıdaki hatalar tam olarak bu kuralı anlatır.

---

## 🚫 Bilerek hata yaptıran üç sorgu

Bir kişinin adını, o adla gruplamadan sayının yanına koymak:

```sql
SELECT d.department_name, e.full_name, count(*) AS people
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
GROUP BY d.department_name
ORDER BY d.department_name;
```

- PostgreSQL reddeder: *column "e.full_name" must appear in the GROUP BY clause or be used in an aggregate function*. Bir grupta birkaç kişi varken tek departman satırında tek bir kişinin adı gösterilemez.

`WHERE` içinde bir toplama fonksiyonu:

```sql
SELECT d.department_name, count(*) AS people
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE count(*) > 2
GROUP BY d.department_name;
```

- PostgreSQL reddeder: *aggregate functions are not allowed in WHERE*. `WHERE` gruplamadan önce çalışır; sayıyla ilgili koşul için `HAVING` kullan.

`HAVING` içinde ne gruplanmış ne de toplanmış bir sütun:

```sql
SELECT d.department_name, count(*) AS people
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
GROUP BY d.department_name
HAVING e.salary > 3000;
```

- PostgreSQL reddeder: *column "e.salary" must appear in the GROUP BY clause or be used in an aggregate function*. `HAVING` tek tek maaşları değil grupları görür; kastettiğin buysa `HAVING max(e.salary) > 3000` ya da `HAVING sum(e.salary) > 3000` yazmalısın.

---

## 🔍 Bir şey eksik — bilerek

Hana rapora bakıp yeni bir soru soruyor: "*Programming'in maaş toplamı bütün stüdyonun ortalamasının üstünde mi?*" Bunu cevaplamak için bir sorgunun sonucunun **başka bir sorgunun içinde** kullanılması gerekir. `GROUP BY` satırları gruplayabilir ama bir grubu, bütün satırlar hakkındaki ayrı bir sorunun sonucuyla karşılaştıramaz.

Bu, **19. Gün** demek: alt sorgular, `EXISTS`, `NOT IN` + `NULL` tuzağı ve küme işlemleri (`UNION`, `INTERSECT`, `EXCEPT`). O gün 17. Gün'den açıkta kalan soruyu da cevaplıyor: **hiçbir projede olmayan kim?**

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Game Design'da iki kişi var ama <code>count(salary)</code> 1 döndürüyor. Neden?</summary>

Diğer maaş Marek'in ve NULL. <code>count(*)</code> satırları sayar, <code>count(salary)</code> ise yalnızca NULL olmayan değerleri.
</details>

<details>
<summary>2. <code>departments LEFT JOIN employees</code> ile başlayınca kimse çalışmadığı halde <code>count(*)</code> Marketing'i 1 kişi gösteriyor. Bunun yerine neyi saymalısın?</summary>

<code>count(e.employee_id)</code>. LEFT JOIN Marketing'e çalışan sütunları NULL olan tek satır verir. <code>count(*)</code> o satırı sayar; <code>count(e.employee_id)</code> NULL'ı yok sayıp 0 döndürür.
</details>

<details>
<summary>3. <code>WHERE</code> ve <code>HAVING</code> hakkındaki hangi cümle doğrudur?</summary>

<code>WHERE</code> gruplamadan önce satırları süzer; <code>HAVING</code> toplamadan sonra grupları süzer. Bu yüzden <code>WHERE count(*) &gt; 2</code> hata verir, <code>HAVING count(*) &gt; 2</code> çalışır.
</details>

<details>
<summary>4. Programming'de üç kişi var: iki bilinen maaş (3000 ve 2800) ve bir NULL. <code>sum(salary)</code> ile <code>avg(salary)</code> ne döndürür?</summary>

<code>sum</code> 5800 (<code>3000 + 2800</code>), <code>avg</code> ise 2900 döndürür; çünkü toplamalar NULL'ı atlar ve bilinen 2 değere böler. <code>count(salary)</code> 2 değerin kullanıldığını doğrular.
</details>

</div>

---

## 🧩 Görev (isteğe bağlı, kodlayanlar için)

> **Ingrid:** İşe alım dalgasından önce her pazartesi açabileceğim bir tablo istiyorum: her departman, kişi sayısı, kaç maaşın bilindiği, kaçının hâlâ eksik olduğu ve bilinen aylık maaş toplamı.

Önce bütün adımları çalıştır, sonra:

1. `dept_report` adında bir tablo oluştur; sütunları `department_name`, `people`, `known_salaries`, `missing_salaries` ve `payroll` olsun.
2. İçinde **her departman için tek satır** bulunsun; Marketing de (sıfır kişiyle) içinde olsun.
3. Bilinmeyen maaşları olduğu gibi bırak: bir departmanda bilinen maaş yoksa `payroll` 0 değil `NULL` olmalı.

<details>
<summary>İpuçları</summary>

1. `departments` tablosundan başla ve boş departmanlar da kalsın diye `LEFT JOIN employees` kullan.
2. `d.department_name` sütununa göre grupla.
3. `count(e.employee_id)` kişileri, `count(e.salary)` bilinen maaşları, `count(e.employee_id) - count(e.salary)` eksik olanları sayar; `sum(e.salary)` bilinen maaş toplamıdır.
4. `CREATE TABLE dept_report AS SELECT …` sorgudan tablo oluşturur. Her ifadeye `AS` ile bir takma ad ver.
</details>

<div data-widget="checks">

*Web sitesinde **Çalışmamı kontrol et**, bu görevlerden hangilerinin yapıldığını gösterir.*

</div>

---

<details>
<summary>💻 Bilgisayarında çalıştır (isteğe bağlı)</summary>

Web sitesi tarayıcının içinde gerçek bir PostgreSQL çalıştırır; hiçbir şey kurmana gerek yok.
Kendi sunucunu istiyorsan ve Docker'ı hiç kullanmadıysan [Ek A](../../appendix/a-docker/README.tr.md) ile başla. Sonra dosyaları sırayla çalıştır — Bash / Git Bash:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day18-group-by-and-having/01_group_by.sql
```

PowerShell (`<` yoktur, bu yüzden dosya borulanır):

```powershell
Get-Content days/day18-group-by-and-having/01_group_by.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

`02_…` ile `05_…` arasındakiler için tekrarla. (Önce 1. ile 17. Günleri çalıştır.)
</details>

---

**Sözlük:** `GROUP BY` · toplama fonksiyonu · `COUNT(*)` ile `COUNT(sütun)` farkı · `SUM` · `AVG` · `MIN` · `MAX` · `HAVING`

**Sıradaki:** 19. Gün — sorgunun içinde bir sorgu: alt sorgular, `EXISTS`, `NOT IN` tuzağı ve küme işlemleri.
