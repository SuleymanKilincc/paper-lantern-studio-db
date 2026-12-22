# 24. Gün — Kayıp güncelleme, kilitler ve deadlock: cevap beklemek olduğunda

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** doğru görünen iki transaction'ın bir güncellemeyi nasıl **kaybettiğini**, bunu tek komutlu `UPDATE` ya da `SELECT … FOR UPDATE` ile nasıl önleyeceğini, **deadlock**'un ne olduğunu ve çoğunu engelleyen basit alışkanlığı.

**Bugünkü kod:** tek oturumlu beş adım, kaydedilmiş iki oturumlu beş hikâye ve bilerek yaşanan iki hata.

---

## 🔁 21. ve 23. Günleri hatırla

- 21. Gün: birleştirme satırları sessizce atar; her aktarımdan sonra say.
- 23. Gün: MVCC okuyanla yazanı yan yana çalıştırır; `SERIALIZABLE` çakışmaya "tekrar dene" diye cevap verir.

---

## 📖 Hikâye

**4. işe alım dalgası.** Oyunun çıkışı yakın ve yayıncı 200 kişiyi daha finanse ediyor: testçiler, programcılar, sanatçılar. İK yazarken muhasebeciler her departmanın aylık maaş limitini belirliyor.

> **Marek:** İki yüz kişi! Bugün aktarın.
>
> **Priya:** Ve sayın.
>
> **Ingrid:** QA limitini 5 000 artırıyorum.
>
> **Omar:** Ben de yeni testçiler için 3 000 artırıyorum.
>
> **Emre:** O zaman limit 8 000 yükselmiş olmalı. Gerçekten yükseldiğinden emin olalım.

---

## 🧠 Kilitler

Bir satırı değiştiren transaction, `COMMIT` ya da `ROLLBACK`'e kadar onu **kilitler**. Aynı satırı değiştirmek isteyen başka bir transaction **bekler**. Düz `SELECT`'ler beklemez.

Beklemek iyidir. Ama iki transaction **birbirini** beklerse kimse kıpırdayamaz:

![Ingrid QA satırını tutup Programming'i bekliyor; Omar Programming'i tutup QA'yi bekliyor](deadlock.tr.svg)

Bu döngüye **deadlock** (kilitlenme) denir.

---

## 🛠️ Adımlar (tek oturum)

### 1. Adım — 200 yeni kişi

```sql
-- file: 01_hiring_wave.sql
-- Day 24 / step 1: hiring wave 4: 200 people, built from 20 first names x 10 roles
WITH first_names AS (
    SELECT name, (n - 1)::integer AS f
    FROM unnest(ARRAY['Ada', 'Bora', 'Cem', 'Dario', 'Ewa', 'Finn', 'Gia', 'Hugo', 'Ines', 'Jonas',
                      'Kira', 'Liam', 'Maja', 'Nico', 'Olga', 'Pavel', 'Rana', 'Sami', 'Timo', 'Uma'])
         WITH ORDINALITY AS t(name, n)
),
roles (l, last_name, department_name, job_title, manager_name, base_salary) AS (
    VALUES (0, 'Akin',    'QA',          'QA Tester',            'Priya Raman',    2200),
           (1, 'Berg',    'QA',          'QA Tester',            'Priya Raman',    2200),
           (2, 'Costa',   'QA',          'QA Tester',            'Priya Raman',    2200),
           (3, 'Dubois',  'Programming', 'Programmer',           'Mateus Silva',   2900),
           (4, 'Eriksen', 'Programming', 'Programmer',           'Mateus Silva',   2900),
           (5, 'Fischer', 'Art',         'Artist',               'Hana Kim',       2800),
           (6, 'Gomez',   'Art',         'Artist',               'Hana Kim',       2800),
           (7, 'Haas',    'Game Design', 'Game Designer',        'Kenji Watanabe', 3100),
           (8, 'Ito',     'Audio',       'Sound Designer',       'Lucas Moreau',   2700),
           (9, 'Jansen',  'Marketing',   'Marketing Specialist', 'Nadia Rossi',    2700)
)
INSERT INTO employees (full_name, hired_on, department_id, job_id, manager_id, salary, work_email)
SELECT fn.name || ' ' || r.last_name,
       DATE '2027-04-05' + (fn.f % 4) * 7,
       d.department_id, j.job_id, m.employee_id,
       r.base_salary + (fn.f % 5) * 100,
       lower(fn.name || '.' || r.last_name) || '@paperlantern.example'
FROM first_names AS fn
CROSS JOIN roles AS r
JOIN departments AS d ON d.department_name = r.department_name
JOIN jobs        AS j ON j.job_title       = r.job_title
JOIN employees   AS m ON m.full_name       = r.manager_name
ORDER BY fn.f, r.l;

-- 23 before + 200 = 223
SELECT count(*) AS people FROM employees;
```

- 20 ad × 10 rol = 200 satır: `CROSS JOIN` her adı her rolle eşleştirir, `unnest … WITH ORDINALITY` adları numaralar.
- 23 + 200 = **223**. Bir yöneticinin adı yanlış yazılsaydı iç birleştirme sessizce 20 kişiyi atardı.

### 2. Adım — maaş limitleri

```sql
-- file: 02_salary_budget.sql
-- Day 24 / step 2: a monthly salary limit for each department: the sum today, rounded up, plus 10 000
CREATE TABLE salary_budget (
    department_id integer PRIMARY KEY REFERENCES departments (department_id),
    monthly_limit numeric(12,2) NOT NULL CONSTRAINT limit_not_negative CHECK (monthly_limit >= 0)
);

INSERT INTO salary_budget (department_id, monthly_limit)
SELECT department_id, ceil(sum(salary) / 1000) * 1000 + 10000
FROM employees
GROUP BY department_id;

SELECT b.department_id, d.department_name,
       sum(e.salary) AS salaries, b.monthly_limit, b.monthly_limit - sum(e.salary) AS room
FROM salary_budget AS b
JOIN departments AS d ON d.department_id = b.department_id
JOIN employees   AS e ON e.department_id = b.department_id
GROUP BY b.department_id, d.department_name
ORDER BY b.department_id;
```

- `salary_budget`'ın anahtarı aynı zamanda yabancı anahtar: departman başına bir satır.
- QA: 167 000'in 156 900'ü kullanılmış.

### 3. Adım — hesabı veritabanı yapsın

```sql
-- file: 03_atomic_update.sql
-- Day 24 / step 3: let the database do the arithmetic: read and write in one statement
UPDATE salary_budget SET monthly_limit = monthly_limit + 5000 WHERE department_id = 6;  -- QA, Ingrid
UPDATE salary_budget SET monthly_limit = monthly_limit + 3000 WHERE department_id = 6;  -- QA, Omar

SELECT department_id, monthly_limit FROM salary_budget WHERE department_id = 6;
```

- `SET monthly_limit = monthly_limit + 5000` **tek** komutta okur ve yazar. Ingrid'in ve Omar'ın artışları toplanır: 175 000.

### 4. Adım — `SELECT … FOR UPDATE`

```sql
-- file: 04_for_update.sql
BEGIN;
-- Day 24 / step 4: when you must read first and decide, lock the row while you think
SELECT monthly_limit FROM salary_budget WHERE department_id = 2 FOR UPDATE;

UPDATE salary_budget SET monthly_limit = monthly_limit + 2000 WHERE department_id = 2;
COMMIT;

SELECT department_id, monthly_limit FROM salary_budget WHERE department_id = 2;
```

- Bazen program okumalı, **düşünmeli**, sonra yazmalı. `FOR UPDATE` satırı daha okurken kilitler.

### 5. Adım — sırayla kilitle

```sql
-- file: 05_lock_order.sql
BEGIN;
-- Day 24 / step 5: touching two rows? lock them first, always in the same order
SELECT department_id, monthly_limit
FROM salary_budget
WHERE department_id IN (2, 6)
ORDER BY department_id
FOR UPDATE;

UPDATE salary_budget SET monthly_limit = monthly_limit - 1000 WHERE department_id = 2;
UPDATE salary_budget SET monthly_limit = monthly_limit + 1000 WHERE department_id = 6;
COMMIT;

SELECT department_id, monthly_limit FROM salary_budget WHERE department_id IN (2, 6) ORDER BY department_id;
```

- Aktarım iki satıra dokunuyor. İkisi de önce, `department_id` sırasıyla kilitleniyor.

---

## 👥 İki oturum, adım adım

İki bağlantılı gerçek bir PostgreSQL'de kaydedildi. 6 numara QA, 2 numara Programming. Basmadan önce cevabı tahmin et.

### A. Kayıp güncelleme

<div data-widget="two-sessions">

| Ingrid (A oturumu) | Omar (B oturumu) | Ne oluyor |
|---|---|---|
| `BEGIN;` |  | Ingrid başlar. |
|  | `BEGIN;` | Omar başlar. |
| `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6;`<br>→ **176000.00** |  | Ingrid QA limitini okur. |
|  | `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6;`<br>→ **176000.00** | Omar da okur. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 181000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | 176 000 + 5 000’i Ingrid hesapladı. Satır artık kilitli. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit = 179000`<br>`WHERE department_id = 6;`<br>→ **bekliyor…** | 176 000 + 3 000’i Omar hesapladı. Omar kilidi beklemek zorunda. |
| `COMMIT;`<br>→ **COMMIT** |  | Kilit bırakılır. Omar’ın güncellemesi hemen çalışır (UPDATE 1). |
|  | `COMMIT;`<br>→ **COMMIT** | Omar da kaydeder. |
| `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6;`<br>→ **179000.00** |  | **Ingrid’in 5 000’i kayboldu.** Ne hata ne uyarı. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 176000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Limiti geri al. |

</div>

- İkisi de okudu, ikisi de kafasında hesapladı, ikisi de yazdı. İkinci yazma, çoktan eskimiş bir sayıdan hesaplanmıştı.

### B. Tek komut: hiçbir şey kaybolmaz

<div data-widget="two-sessions">

| Ingrid (A oturumu) | Omar (B oturumu) | Ne oluyor |
|---|---|---|
| `BEGIN;` |  | Ingrid başlar. |
| `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit + 5000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Veritabanı tek komutta okur ve yazar. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit + 3000`<br>`WHERE department_id = 6;`<br>→ **bekliyor…** | Omar aynı satırı bekler. |
| `COMMIT;`<br>→ **COMMIT** |  | Omar’ın güncellemesi artık **yeni değerin üstünde** çalışır. |
| `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6;`<br>→ **184000.00** |  | 176 000 + 5 000 + 3 000. Hiçbir şey kaybolmadı. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 176000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Limiti geri al. |

</div>

### C. `FOR UPDATE`: sıranı bekle

<div data-widget="two-sessions">

| Ingrid (A oturumu) | Omar (B oturumu) | Ne oluyor |
|---|---|---|
| `BEGIN;` |  | Ingrid başlar. |
| `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6 FOR UPDATE;`<br>→ **176000.00** |  | Oku **ve kilitle**: “bunu değiştireceğim.” |
|  | `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6;`<br>→ **176000.00** | Düz okuma engellenmez (MVCC). |
|  | `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6 FOR UPDATE NOWAIT;`<br>→ **ERROR: could not obtain lock on row in relation "salary_budget"** | `NOWAIT` ile Omar beklemek yerine hata alır. |
|  | `BEGIN;` | Omar bir transaction açar. |
|  | `SELECT monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id = 6 FOR UPDATE;`<br>→ **bekliyor…** | `NOWAIT` olmadan Omar sıraya girer. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 181000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Ingrid karar verip yazar. |
| `COMMIT;`<br>→ **COMMIT** |  | Omar’ın `SELECT`’i şimdi **181000.00**, yani taze değeri döndürür. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit = 184000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** | Omar doğru sayıdan hesaplar. |
|  | `COMMIT;`<br>→ **COMMIT** | İki artış da korunur. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 176000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Limiti geri al. |

</div>

### D. Deadlock

<div data-widget="two-sessions">

| Ingrid (A oturumu) | Omar (B oturumu) | Ne oluyor |
|---|---|---|
| `BEGIN;` |  | Ingrid QA’den (6) Programming’e (2) 1 000 aktaracak. |
|  | `BEGIN;` | Omar ters yöne 1 000 aktaracak. |
| `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit - 1000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | Ingrid QA’yi kilitler. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit - 1000`<br>`WHERE department_id = 2;`<br>→ **UPDATE 1** | Omar Programming’i kilitler. |
| `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit + 1000`<br>`WHERE department_id = 2;`<br>→ **bekliyor…** |  | Ingrid Programming’i istiyor. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit + 1000`<br>`WHERE department_id = 6;`<br>→ **ERROR: deadlock detected** | Omar QA’yi istiyor: döngü. Yaklaşık bir saniye sonra PostgreSQL birini iptal eder; burada Omar’ı. Ingrid’in güncellemesi geçer. |
| `COMMIT;`<br>→ **COMMIT** |  | Ingrid’in aktarımı tamam. |
|  | `COMMIT;`<br>→ **ROLLBACK** | Omar’ın bütün transaction’ı gitti. Baştan çalıştırmalı. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 176000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | QA’yi geri al. |
| `UPDATE salary_budget`<br>`SET monthly_limit = 149000`<br>`WHERE department_id = 2;`<br>→ **UPDATE 1** |  | Programming’i geri al. |

</div>

- *deadlock detected* alan program, serialization hatasında olduğu gibi transaction'ı yeniden denemelidir.

### E. Herkes aynı sırayla: döngü yok

<div data-widget="two-sessions">

| Ingrid (A oturumu) | Omar (B oturumu) | Ne oluyor |
|---|---|---|
| `BEGIN;` |  | Aynı iki aktarım. |
|  | `BEGIN;` | Ama ikisi de söz veriyor: **önce 2, sonra 6**. |
| `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit + 1000`<br>`WHERE department_id = 2;`<br>→ **UPDATE 1** |  | Ingrid 2’yi kilitler. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit - 1000`<br>`WHERE department_id = 2;`<br>→ **bekliyor…** | Omar elinde hiçbir kilit olmadan kapıda bekler. |
| `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit - 1000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** |  | 6’yı kimse tutmuyor, Ingrid devam eder. |
| `COMMIT;`<br>→ **COMMIT** |  | Omar’ın ilk güncellemesi şimdi çalışır. |
|  | `UPDATE salary_budget`<br>`SET monthly_limit =`<br>`monthly_limit + 1000`<br>`WHERE department_id = 6;`<br>→ **UPDATE 1** | Döngü oluşamaz. |
|  | `COMMIT;`<br>→ **COMMIT** | İki aktarım da gerçekleşti. |
| `SELECT department_id, monthly_limit`<br>`FROM salary_budget`<br>`WHERE department_id IN (2, 6)`<br>`ORDER BY department_id;`<br>→ **2: 149000.00<br>6: 176000.00** |  | Biri bir yöne, diğeri ters yöne 1 000 aktardı; sayılar eski haline döndü. |

</div>

- **Kural:** bir transaction birden çok satıra dokunuyorsa her yerde aynı sırayla kilitle (örneğin id'ye göre) ve transaction'ları kısa tut.

---

## 🚫 Başarısız olan iki komut *(bilerek)*

Bir özeti kilitlemek:

```sql
SELECT count(*) FROM salary_budget FOR UPDATE;
```

- *FOR UPDATE is not allowed with aggregate functions*. Kilit satıra aittir; sayım tablonun bir satırı değildir.

Sıfırın altına inmek:

```sql
UPDATE salary_budget SET monthly_limit = monthly_limit - 999999 WHERE department_id = 1;
```

- *violates check constraint "limit_not_negative"*. Kilitler başka insanlara karşı, kısıtlar yanlış değerlere karşı korur. İkisi de gerekir.

---

## 🔍 Bir şey eksik — bilerek

Stüdyoda 223 kişi var ve oyun çıkmak üzere. Çıkıştan sonra veritabanında yüzlerce değil **milyonlarca** oyun oturumu olacak. "4242 numaralı oyuncunun oturumlarını göster" sorusu hepsini okumamalı. Bu **25. Gün**: indeksler.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. İki muhasebeci de 176 000 okuyor ve her biri kendi toplamını yazıyor. Ne kaybolur?</summary>

İlk yazılan: ikincisi eski değerden hesaplanmıştı ve üstüne yazar.
</details>

<details>
<summary>2. <code>SELECT … FOR UPDATE</code> neyi engeller?</summary>

Aynı satırları kilitlemek ya da değiştirmek isteyen diğer transaction'ları. Düz okumalar çalışmaya devam eder.
</details>

<details>
<summary>3. İki transaction aynı iki satırı ters sırayla kilitliyor. Ne olabilir?</summary>

Deadlock. PostgreSQL fark eder ve birini iptal eder.
</details>

<details>
<summary>4. Çoğu deadlock nasıl önlenir?</summary>

Satırları her yerde aynı sırayla kilitleyerek ve transaction'ları kısa tutarak.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Ingrid:** Art'ın limitinde ihtiyacından fazla yer var. 4 000'ini güvenli şekilde Audio'ya aktarın. Bir de çıkış partisinde 10 koltuk var; kimse fazla rezervasyon yapamasın.

Önce bütün adımları çalıştır, sonra:

1. Tek transaction'da Art (7) ve Audio (1) satırlarını **id sırasıyla** kilitle, sonra Art'tan Audio'ya 4 000 aktar.
2. `pool_name` (birincil anahtar) ve `seats_left` (negatif olamaz) sütunlu bir `launch_seats` tablosu oluştur ve tek satır ekle: `launch`, 10.
3. **Tek** bir `UPDATE` ile 3 koltuk ayır; 3'ten az kaldıysa hiçbir şey değiştirmesin. Sonra aynı şekilde 20 koltuk ayırmayı dene ve hiçbir şeyin değişmediğini kontrol et.

<details>
<summary>İpuçları</summary>

1. `SELECT … WHERE department_id IN (1, 7) ORDER BY department_id FOR UPDATE;`
2. `CHECK (seats_left >= 0)`.
3. Koşulu `WHERE`'e koy: `… WHERE pool_name = 'launch' AND seats_left >= 3`.
</details>

<div data-widget="checks">

*Web sitesinde **Çalışmamı kontrol et** bu görevlerden hangilerinin tamam olduğunu gösterir.*

</div>

---

<details>
<summary>💻 Kendi bilgisayarında çalıştır (isteğe bağlı)</summary>

Web sitesi tarayıcının içinde gerçek bir PostgreSQL çalıştırır, hiçbir şey kurmana gerek yok.
Kendi sunucunu istiyorsan ve Docker'ı hiç kullanmadıysan [Ek A](../../appendix/a-docker/README.tr.md) ile başla. Dosyaları sırayla çalıştır:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day24-locks-and-deadlock/01_hiring_wave.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day24-locks-and-deadlock/01_hiring_wave.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `05_…`'e kadar tekrar et. (Önce 1'den 23'e kadar olan günleri çalıştır.) İki oturumlu hikâyeler için iki terminalde `docker exec -it company-postgres psql -U company_user -d company_db` aç.
</details>

---

**Sözlük:** kayıp güncelleme · satır kilidi · `FOR UPDATE` · `NOWAIT` · deadlock · kilit sırası · atomik güncelleme

**Sıradaki:** 25. Gün — indeksler: milyonların içinde tek satırı bulmak.
