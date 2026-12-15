# 15. Gün — Filtreleme, sıralama, CASE ve NULL tuzakları

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** bir tabloya her şeyi listelettirmek yerine bir *soru* sormayı: `WHERE`, `ORDER BY`, `LIMIT`, `LIKE`, `IN`, `BETWEEN`; her satıra `CASE` ile etiket koymayı ve **NULL**'ın bir soruya sessizce yanlış cevap verdirdiği yerleri. **3. Hafta başlıyor.**

**Bugünkü kod:** yedi adım ve bilerek yaşanan iki hata.

---

## 🔁 2., 3. ve 14. Günleri hatırla

- 2. Gün: NULL *bilinmiyor* demek; `= NULL` hiçbir şey bulmaz, `IS NULL` bulur. (Bugün bunun devamı var.)
- 3. Gün: `UPDATE … WHERE` yalnızca adını verdiğin satırları değiştirir.
- 14. Gün: iç `JOIN` satırları sessizce atar. Bugün, satırları tek kelime etmeden *atan* daha fazla şey göreceğiz.

---

## 📖 Hikâye

Pazartesi, 3. Haftanın ilk günü. İki hafta boyunca yalnızca tablo kurduk. Şimdi insanlar **cevap** istiyor.

> **Marek:** Yayıncının formu herkesin kıdemini soruyor. Sadece iki kelime: junior ya da senior. On dakikalık iş, değil mi?
>
> **Emre:** Junior ya da senior, neye göre?
>
> **Ingrid:** Maaş kademesine göre. Senior, ayda 3 500 ve üzeri demek. Maaşlar bende bir listede, size vereceğim.
>
> **Hana:** Kimseye etiket koymadan önce listeye *bakabilir* miyiz? Sıralayıp, süzüp?
>
> **Priya:** Bir de: üç kurucunun henüz maaşı yok.
>
> **Marek:** Boş demek hiç kimse demek, yani junior. Bitti.
>
> **Emre:** Boş, hiç kimse demek değil. *Henüz kimse karar vermedi* demek. Bu başka bir cevap.

---

## 🛠️ Plan

1. Ingrid'in maaşlarını tabloya ekle.
2. **Süzmeyi** (`WHERE`), **sıralamayı** ve **sınırlamayı** (`ORDER BY`, `LIMIT`) öğren.
3. NULL'ın bizi nerede kandırdığını gör.
4. Herkese `CASE` ile etiket koy.

### 1. Adım — maaşlar

```sql
-- file: 01_add_salary.sql
-- Day 15 / step 1: Ingrid hands over the monthly salaries (the three founders have not decided theirs yet)
ALTER TABLE employees ADD COLUMN salary NUMERIC(10,2) CONSTRAINT salary_positive CHECK (salary > 0);

UPDATE employees SET salary = 4200 WHERE full_name = 'Kenji Watanabe';
UPDATE employees SET salary = 3300 WHERE full_name = 'Sofia Herrera';
UPDATE employees SET salary = 3100 WHERE full_name = 'Lucas Moreau';
UPDATE employees SET salary = 3900 WHERE full_name = 'Priya Raman';
UPDATE employees SET salary = 4600 WHERE full_name = 'Ingrid Johansson';
UPDATE employees SET salary = 4800 WHERE full_name = 'Amara Okafor';
UPDATE employees SET salary = 3000 WHERE full_name = 'Mateus Silva';
UPDATE employees SET salary = 2900 WHERE full_name = 'Deniz Yilmaz';
UPDATE employees SET salary = 2200 WHERE full_name = 'Tomas Novak';
UPDATE employees SET salary = 2300 WHERE full_name = 'Chloe Martin';
UPDATE employees SET salary = 2200 WHERE full_name = 'Yuki Tanaka';
UPDATE employees SET salary = 2800 WHERE full_name = 'Mina Park';

SELECT employee_id, full_name, hired_on, salary FROM employees ORDER BY employee_id;
```

- Yeni bir sütun herkes için NULL başlar; `UPDATE … WHERE` bilinen maaşları doldurur. 7. Günün `CHECK`'i sıfır ya da negatif maaşı reddeder.
- Üç kurucu **NULL** kalır: maaşları *kararlaştırılmadı*, sıfır değil.

### 2. Adım — `WHERE`: yalnızca uyan satırları tut

```sql
-- file: 02_filtering.sql
-- Day 15 / step 2: WHERE keeps only the rows for which the condition is true

-- a date is compared like a number (write it as DATE 'YYYY-MM-DD')
SELECT full_name, hired_on FROM employees WHERE hired_on >= DATE '2027-01-01' ORDER BY hired_on, full_name;

-- BETWEEN includes both ends
SELECT full_name, salary FROM employees WHERE salary BETWEEN 2800 AND 3300 ORDER BY salary;

-- IN is a short way to write several ORs (2 = Programming, 6 = QA)
SELECT full_name, department_id FROM employees WHERE department_id IN (2, 6) ORDER BY department_id, full_name;

-- LIKE matches a pattern: % is any number of characters, _ is exactly one; ILIKE ignores capitals
SELECT full_name FROM employees WHERE full_name LIKE 'M%' ORDER BY full_name;
SELECT full_name FROM employees WHERE full_name ILIKE '%ma%' ORDER BY full_name;
```

- `hired_on >= DATE '2027-01-01'` tarihleri sayı gibi karşılaştırır.
- `BETWEEN 2800 AND 3300` **iki ucu da** içerir.
- `IN (2, 6)`, `= 2 OR = 6` yazmanın kısa yolu. (Departman *numaraları* sevimli değil. 16. Günde adlarını kullanacağız.)
- `LIKE 'M%'`: `%` her uzunlukta karakter (hiç olmasa da), `_` tam olarak bir karakter demek. `ILIKE` büyük/küçük harfe bakmaz.
- `WHERE` bir satırı yalnızca koşul **doğruysa** tutar. Bu cümleyi aklında tut; bugünün anahtarı bu.

### 3. Adım — `AND`, `OR`'dan güçlüdür

```sql
-- file: 03_and_or.sql
-- Day 15 / step 3: AND is stronger than OR (people in QA or Programming who earn at least 3000)

-- without parentheses: department 6, OR (department 2 AND salary >= 3000)
SELECT full_name, department_id, salary FROM employees
WHERE department_id = 6 OR department_id = 2 AND salary >= 3000
ORDER BY department_id, full_name;

-- with parentheses: what we meant
SELECT full_name, department_id, salary FROM employees
WHERE (department_id = 6 OR department_id = 2) AND salary >= 3000
ORDER BY department_id, full_name;
```

- Parantezsiz ilk sorgu şunu söyler: *6. departmanın hepsi* **ya da** *(2. departman ve en az 3 000 kazanan)*. Beş satır; 3 000'den az kazanan üç QA test uzmanı da içinde.
- Parantezle istediğimizi alıyoruz: iki satır. **`AND` ve `OR`'u karıştırdığında her zaman parantez kullan.**

### 4. Adım — sıralama ve sınırlama

```sql
-- file: 04_sorting_and_limit.sql
-- Day 15 / step 4: ORDER BY, NULLS LAST, LIMIT and OFFSET

-- "the top earners", written the obvious way
SELECT full_name, salary FROM employees ORDER BY salary DESC LIMIT 3;

-- in PostgreSQL NULL counts as the biggest value, so in a DESC order it comes first
SELECT full_name, salary FROM employees ORDER BY salary DESC NULLS LAST LIMIT 3;

-- the two newest hires, ties broken by name; then the next two (page 2)
SELECT full_name, hired_on FROM employees ORDER BY hired_on DESC, full_name LIMIT 2;
SELECT full_name, hired_on FROM employees ORDER BY hired_on DESC, full_name LIMIT 2 OFFSET 2;
```

- `ORDER BY salary DESC` en büyükten sıralar. PostgreSQL'de NULL **en büyük** değer sayılır; bu yüzden "en çok kazanan üç kişi" maaşı olmayan kurucular oldu! `NULLS LAST` bilinmeyenleri sona atar.
- `ORDER BY`'daki ikinci sütun eşitliği bozar (`hired_on DESC, full_name`). Eşitlik bozucu olmazsa eşit satırlar herhangi bir sırada gelebilir.
- `LIMIT 2` *sıralı sonucun* ilk iki satırını alır; `OFFSET 2` ilk ikisini atlar (2. sayfa). **`ORDER BY` olmadan `LIMIT` "bazı" satırları döndürür, ilk satırları değil.**

---

## 🧭 PostgreSQL'in düşündüğü sıra

![Bir sorgunun sırası: FROM, WHERE, SELECT, ORDER BY, LIMIT](query-order.tr.svg)

`SELECT`'i ilk *yazıyoruz*, ama PostgreSQL yukarıdaki sırayla çalışır. Bu, herkesi bir kez şaşırtan bir hatayı açıklıyor *(bilerek hata verir)*:

```sql
SELECT full_name, salary * 12 AS yearly
FROM employees
WHERE yearly > 40000;
```

- `yearly` `SELECT` adımında doğuyor ve `WHERE` ondan *önce* çalışıyor. Hesabı `WHERE`'de tekrarla (`WHERE salary * 12 > 40000`). `ORDER BY`, `SELECT`'ten sonra çalışır; orada takma ad kullanılabilir.

---

## 🕳️ NULL tuzakları

### 5. Adım — "bilinmiyor" bir soruya ne yapar

```sql
-- file: 05_null_traps.sql
-- Day 15 / step 5: NULL traps (a missing salary is "unknown", and WHERE keeps only "true")

SELECT count(*) AS people FROM employees;

-- everybody who does not earn 3000? the people with an unknown salary are not in the answer
SELECT count(*) AS paid_something_else FROM employees WHERE salary <> 3000;

-- IS DISTINCT FROM treats NULL as a value that differs from 3000
SELECT count(*) AS really_not_3000 FROM employees WHERE salary IS DISTINCT FROM 3000;

-- how SQL reasons with "unknown": null, false, true, null, null
SELECT (NULL = NULL)           AS equal,
       (NULL AND false)        AS and_false,
       (NULL OR true)          AS or_true,
       NOT (NULL::boolean)     AS not_unknown,
       (3 > NULL)              AS bigger;

-- NOT IN with a NULL in the list: x <> 3000 AND x <> NULL is never true
SELECT count(*) AS not_in_result FROM employees WHERE salary NOT IN (3000, NULL);
```

- 15 kişi var ama `salary <> 3000` yalnızca **11** kişiyi sayıyor. Tam 3 000 kazanan kişi beklendiği gibi dışarıda; maaşı bilinmeyen üç kişi de dışarıda, çünkü "bilinmeyen 3000 değil" *bilinmiyor* sonucunu verir ve `WHERE` *doğru* ister. `IS DISTINCT FROM` şunu der: NULL'ı 3000'den farklı bir değer say. 14 kişi buluyor.
- Küçük tablo, SQL'in üç sonuçla (doğru, yanlış, **bilinmiyor**) nasıl akıl yürüttüğünü gösteriyor: `NULL = NULL` bilinmiyor, `NULL AND false` yanlış (bir yanlış yeter), `NULL OR true` doğru (bir doğru yeter), `NOT bilinmiyor` bilinmiyor.
- `NOT IN (3000, NULL)` **sıfır** satır döndürür: `<> 3000 AND <> NULL` demektir ve ikinci kısım asla doğru olmaz. `NOT IN` listesindeki tek bir NULL cevabı sessizce boşaltır. (19. Gün bunu alt sorgularla yeniden karşılıyor.)

### 6. Adım — `COALESCE`

```sql
-- file: 06_coalesce.sql
-- Day 15 / step 6: COALESCE picks the first value that is not NULL

-- good use: what to SHOW when an e-mail address is missing
SELECT full_name, COALESCE(work_email, '(no e-mail yet)') AS email_to_show
FROM employees ORDER BY employee_id;

-- bad use: pretending "unknown" is zero changes the answer
SELECT round(avg(salary), 0)              AS average_of_the_known,
       round(avg(COALESCE(salary, 0)), 0) AS average_if_unknown_were_zero
FROM employees;
```

- `COALESCE(a, b, …)` NULL olmayan ilk değeri döndürür. **Ne gösterileceği** için mükemmel: "(no e-mail yet)".
- **Sayılar** için tehlikeli: bilinmeyeni 0 saymak ortalamayı 3 275'ten 2 620'ye çeker. `avg` (18. Gün) NULL'ları sessizce atlar ve dürüst davranış budur. `COALESCE` "ne yazdırayım?" sorusunu cevaplar, hiçbir zaman "ne doğru?" sorusunu değil.

---

## 🏷️ Marek'in etiketleri

### 7. Adım — `CASE WHEN`

```sql
-- file: 07_case_labels.sql
-- Day 15 / step 7: CASE WHEN, "label everyone junior or senior"

-- Marek's version: senior from 3500, everybody else is junior
SELECT full_name, salary,
       CASE WHEN salary >= 3500 THEN 'senior' ELSE 'junior' END AS marek_label
FROM employees
ORDER BY salary DESC NULLS LAST, full_name;

-- our version: ask about the unknown first (CASE tries the branches from top to bottom)
SELECT full_name, salary,
       CASE WHEN salary IS NULL  THEN 'not decided'
            WHEN salary >= 3500  THEN 'senior'
            ELSE 'junior'
       END AS grade
FROM employees
ORDER BY salary DESC NULLS LAST, full_name;
```

- `CASE` dalları **yukarıdan aşağıya** geçer ve doğru olan ilkini kullanır. Hiçbir dal uymuyor ve `ELSE` yok mu? NULL alırsın.
- Marek'in sürümü: Emre, Hana ve Marek (kurucular) **junior** etiketi aldı. `ELSE` bilinmeyenleri yakaladı. Bizim sürümde ilk dal `IS NULL` soruyor, onlar da **not decided** oluyor.
- Bir `CASE`'in dalları aynı türden değer döndürmeli. Bu bilerek hata verir:

```sql
SELECT full_name,
       CASE WHEN salary >= 3500 THEN 'senior' ELSE 0 END AS grade
FROM employees;
```

- PostgreSQL `0` yüzünden `'senior'`'u tam sayıya çevirmeye çalışır. Her dalı aynı türde tut (metinle metin).

> **Priya:** Yayıncının formunda üç kurucunun "junior" yazması komik bir e-posta olurdu.
>
> **Emre:** Üstelik doğru görünen ama yanlış bir sorgu. Dürüst etiketler "not decided" içerenler.
>
> **Ingrid:** Kurucuların maaşını gelecek hafta kararlaştıracağım. O zaman bu etiketler kendiliğinden değişir.

---

## 🔍 Bir şey eksik — bilerek

2. Adıma tekrar bak: `department_id IN (2, 6)`. 6'nın ne olduğunu kim hatırlıyor? Adlar başka bir tabloda ve "**kim hangi oyunda çalışıyor?**" sorusu aynı anda *üç* tablo ister. **16. Gün** `JOIN`'i öğretiyor.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. <code>WHERE salary &lt;&gt; 3000</code> — maaşı NULL olanlara ne olur?</summary>

Sonuçta yoklar. "Bilinmeyen 3000 değil" bilinmiyor sonucunu verir ve `WHERE` yalnızca koşulun doğru olduğu satırları tutar. `IS DISTINCT FROM` kullan ya da `OR salary IS NULL` ekle.
</details>

<details>
<summary>2. <code>ORDER BY salary DESC LIMIT 3</code> maaşı olmayan üç kişiyi döndürüyor. Neden?</summary>

PostgreSQL'de NULL en büyük değer sayılır; bu yüzden azalan sıralamada ilk gelir. `ORDER BY salary DESC NULLS LAST` yaz.
</details>

<details>
<summary>3. <code>salary NOT IN (3000, NULL)</code> hiç satır döndürmüyor. Neden?</summary>

`salary <> 3000 AND salary <> NULL` demektir. İkinci kısım her satır için bilinmiyor, bu yüzden koşulun tamamı hiçbir zaman doğru olmaz.
</details>

<details>
<summary>4. <code>ORDER BY yearly</code> neden takma adı kullanabiliyor da <code>WHERE yearly &gt; 40000</code> kullanamıyor?</summary>

`SELECT` takma adı `WHERE` çalıştıktan sonra, `ORDER BY` çalışmadan önce üretir. İş sırası: FROM, WHERE, SELECT, ORDER BY, LIMIT.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Ingrid:** Cuma günü Ocak ayında işe girenleri değerlendireceğim. Hepsinin notlandırılmış olduğu, kendi başına bir tablo lazım; gün boyu açık tutabileyim. 3 500'den itibaren **senior**, 2 500'den itibaren **mid**, altı **junior**, maaşı bilinmeyenler **not decided**.

Önce bütün adımları çalıştır, sonra:

1. `employees` tablosundan `full_name`, `salary` ve `grade` sütunlarıyla bir `pay_review` tablosu oluştur.
2. Yalnızca `2027-01-01` ve sonrasında işe girenleri tut.
3. `grade`'i dört sonuçlu bir `CASE` ile hesapla.

<details>
<summary>İpuçları</summary>

1. `CREATE TABLE pay_review AS SELECT … FROM employees …` bir sorgunun sonucunu yeni bir tabloya kopyalar (bunu 11. Günde kullandın).
2. 2. Adımdaki süzgeç: `WHERE hired_on >= DATE '2027-01-01'`.
3. 7. Adımdaki `CASE`'ten başla ve `senior` dalıyla `ELSE` arasına bir `WHEN salary >= 2500 THEN 'mid'` dalı daha ekle. Dalların sırası önemli.
</details>

*Sonra düşünmen gereken bir şey:* `pay_review` bir **kopya**. Mina'nın maaşı yarın değişirse satırı eski kalır. 27. Gün, cevabı değil soruyu saklamanın bir yolunu gösteriyor.

<div data-widget="checks">

*Web sitesinde **Çalışmamı kontrol et** bu görevlerden hangilerinin tamam olduğunu gösterir.*

</div>

---

<details>
<summary>💻 Kendi bilgisayarında çalıştır (isteğe bağlı)</summary>

Web sitesi tarayıcının içinde gerçek bir PostgreSQL çalıştırır, hiçbir şey kurmana gerek yok.
Kendi sunucunu istiyorsan ve Docker'ı hiç kullanmadıysan [Ek A](../../appendix/a-docker/README.tr.md) ile başla. Sonra dosyaları sırayla çalıştır. Bash / Git Bash:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day15-filtering-sorting-case-null/01_add_salary.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day15-filtering-sorting-case-null/01_add_salary.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `07_…`'e kadar tekrar et. (Önce 1'den 14'e kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** `WHERE` · `ORDER BY` · `NULLS LAST` · `LIMIT` / `OFFSET` · `BETWEEN` · `IN` · `LIKE` / `ILIKE` · `IS DISTINCT FROM` · üç değerli mantık · `COALESCE` · `CASE WHEN`

**Sıradaki:** 16. Gün — INNER JOIN: kim hangi oyunda çalışıyor?
