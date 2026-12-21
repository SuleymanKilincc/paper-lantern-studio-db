# 19. Gün — Alt sorgular ve küme işlemleri: hiçbir projede olmayan kim?

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** bir sorguyu **başka bir sorgunun içine** koymayı (alt sorgu), `IN`, `EXISTS` ve `NOT EXISTS` ile nasıl kullanılacağını, liste `NULL` içerdiğinde `NOT IN`'in neden bozulduğunu ve `UNION`, `INTERSECT`, `EXCEPT` ile sonuç kümelerinin nasıl birleştirileceğini.

**Bugünkü kod:** beş adım ve bilerek yapılan üç tuzak.

---

## 🔁 9., 15., 17. ve 18. Günleri hatırla

- 9. Gün: `assignments`, "bu kişi bu oyunda çalışıyor" ikililerinden her biri için bir satır tutar. `employees` ile `games` arasında durur.
- 15. Gün: `x NOT IN (..., NULL)` hiçbir zaman doğru olmaz, çünkü `x <> NULL` bilinmiyor sonucunu verir.
- 17. Gün: `LEFT JOIN … WHERE a.employee_id IS NULL` bir anti-join'dir: eşi olmayan insanları bulur.
- 18. Gün: `AVG(salary)` NULL'ı yok sayar ve tek bir sayı verir; o sayıyı başka bir sorgunun içinde kullanabiliriz.

---

## 📖 Hikâye

Hana sıradaki çalışma dönemini planlıyor ve kimsenin henüz sormadığı bir listeye ihtiyaç duyuyor.

> **Hana:** Kimin hangi oyunda çalıştığını biliyorum. Şimdi bunun tersi lazım: **hiçbir projede olmayan** kim?
>
> **Marek:** Kolay iş. Dokuz atama satırını listeler, isimleri personel listesinden tek tek çizerim.
>
> **Emre:** On beş kişi ve iki oyunumuz var. Liste büyüyünce elle çizmek işe yaramaz. SQL bir soruyu başka bir sorunun içinde sorabilir.
>
> **Priya:** O zaman `NOT IN` konusunda dikkatli ol. Listedeki tek bir `NULL` cevabı sessizce boşaltıverir.
>
> **Ingrid:** Bu arada: stüdyo ortalamasının üstünde kim kazanıyor? Ortalamanın kendisi de ayrı bir soru.

---

## 🧠 Sorgunun içinde sorgu, kümelerin birleşimi

![Dış sorguyu besleyen bir alt sorgu ve dört küme işlemi](subqueries-set-ops.tr.svg)

Bir **alt sorgu**, parantez içine yazılmış bir `SELECT`'tir. Üç şey döndürebilir:

- **tek bir değer** (*skaler alt sorgu*) — tek değer kullanılabilen her yerde, `>` işaretinden sonra ya da `SELECT` içinde kullanılabilir;
- **bir değer listesi** — `IN` veya `NOT IN` ile kullanılır;
- **varlığı sınanacak satırlar** — `EXISTS` veya `NOT EXISTS` ile kullanılır.

Küme işlemleri **iki tam sonuç kümesi** üzerinde çalışır; iki tarafta da sütun sayısı aynı ve tipler uyumlu olmalıdır:

- `UNION` — birinci **veya** ikinci sonuçtaki satırlar, kopyalar silinir;
- `UNION ALL` — aynısı, ama kopyalar kalır;
- `INTERSECT` — **iki sonuçta da** bulunan satırlar;
- `EXCEPT` — birinci sonuçta olup ikincide **olmayan** satırlar.

---

## 🛠️ Adımlar

### 1. Adım — skaler alt sorgu

```sql
-- file: 01_scalar_subquery.sql
-- Day 19 / step 1: a query inside a query can produce one value

-- the studio average on its own (known salaries only)
SELECT round(avg(salary), 2) AS studio_average
FROM employees;

-- who earns more than that average? the inner query runs first and gives one number
SELECT full_name, salary
FROM employees
WHERE salary > (SELECT avg(salary) FROM employees)
ORDER BY salary DESC, full_name;

-- a scalar subquery can also stand in the SELECT list like a single value
SELECT full_name, salary,
       (SELECT round(avg(salary), 2) FROM employees) AS studio_average
FROM employees
WHERE salary IS NOT NULL
ORDER BY salary DESC, full_name;
```

- `(SELECT avg(salary) FROM employees)` **tek bir sayı** döndürür: bilinen maaşların ortalaması, `3275.00`. Dış sorgu her maaşı bu sayıyla karşılaştırır.
- Ortalamanın üstünde beş kişi var: Amara, Ingrid, Kenji, Priya ve Sofia. Emre, Marek ve Hana'nın maaşı `NULL` olduğu için karşılaştırma bilinmiyor sonucunu verir ve sonuca girmezler.
- Skaler alt sorgu `SELECT` listesinde de durabilir; veritabanının hesapladığı bir sabit gibi.

### 2. Adım — `IN` ve `NOT IN` + `NULL` tuzağı

```sql
-- file: 02_in_and_not_in.sql
-- Day 19 / step 2: IN checks membership in a list produced by a subquery

-- managers: their employee_id appears as somebody's manager_id
SELECT full_name
FROM employees
WHERE employee_id IN (SELECT manager_id FROM employees)
ORDER BY full_name;

-- who is NOT a manager? NOT IN looks right, but the subquery contains NULL (Emre's manager_id)
SELECT full_name
FROM employees
WHERE employee_id NOT IN (SELECT manager_id FROM employees)
ORDER BY full_name;

-- remove the NULL from the subquery list and the answer appears (11 people)
SELECT full_name
FROM employees
WHERE employee_id NOT IN (SELECT manager_id FROM employees WHERE manager_id IS NOT NULL)
ORDER BY full_name;
```

- İç sorgu `SELECT manager_id FROM employees`, birilerini yönetenlerin id'lerini döndürür. `IN`, id'si bu listede olan çalışanları tutar: Emre, Hana, Marek ve Priya.
- `NOT IN` herkesin geri kalanını vermeliydi, ama **hiç satır** döndürmez. İç listede Emre'nin `NULL` manager_id'si vardır ve **her** satır için `employee_id <> NULL` bilinmiyor sonucunu verir. Tek bir NULL bütün `NOT IN`'i bozar.
- Alt sorguda NULL'ı dışarıda bırakmak, kimseyi yönetmeyen 11 kişiyi verir. `NOT EXISTS` veya `EXCEPT` de çalışırdı; sonraki adımlar onları gösteriyor.

### 3. Adım — `EXISTS` ve `NOT EXISTS`

```sql
-- file: 03_exists.sql
-- Day 19 / step 3: EXISTS asks "is there at least one matching row?"

-- departments that have at least one employee (Marketing disappears again)
SELECT d.department_name
FROM departments AS d
WHERE EXISTS (
    SELECT 1
    FROM employees AS e
    WHERE e.department_id = d.department_id
)
ORDER BY d.department_name;

-- who is on no project at all? NOT EXISTS does not care about NULLs
SELECT e.full_name
FROM employees AS e
WHERE NOT EXISTS (
    SELECT 1
    FROM assignments AS a
    WHERE a.employee_id = e.employee_id
)
ORDER BY e.full_name;
```

- `EXISTS` her departman için evet/hayır sorusu sorar: *bu department_id ile en az bir çalışan satırı var mı?* Marketing'de yoktur, bu yüzden dışarıda kalır; yedi departman kalır.
- `NOT EXISTS` Hana'nın sorusunu cevaplar: **hiçbir projede olmayan kim?** 8 kişi döndürür. Bu bir **ilişkili** alt sorgudur: iç sorgu, dış satırın `e.employee_id` değerine başvurur.
- `EXISTS` yalnızca bir satırın var olup olmadığına bakar. Alt sorgudan bir değer döndürmez, bu yüzden bir `NULL` listesi onu bozamaz. `SELECT 1` yalnızca bir alışkanlıktır; o `1` sonuca gitmez.

### 4. Adım — `UNION`, `UNION ALL` ve `INTERSECT`

```sql
-- file: 04_union_intersect.sql
-- Day 19 / step 4: UNION, UNION ALL and INTERSECT combine two result sets

-- people on Moonlit Harbor OR Paper Kites: UNION removes duplicates (7 people)
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Moonlit Harbor'
UNION
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Paper Kites'
ORDER BY full_name;

-- UNION ALL keeps both copies: 9 rows, because Hana and Marek work on both games
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Moonlit Harbor'
UNION ALL
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Paper Kites'
ORDER BY full_name;

-- INTERSECT keeps only people in BOTH lists: Hana Kim and Marek Nowak
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Moonlit Harbor'
INTERSECT
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
JOIN games       AS g ON g.game_id     = a.game_id
WHERE g.title = 'Paper Kites'
ORDER BY full_name;
```

- Her dal normal bir sorgudur ve tek sütun (`full_name`) döndürür. `ORDER BY` bir kez en sonda yazılır ve birleşik sonucun tamamını sıralar.
- `UNION` **7** kişi döndürür: en az bir oyunda olan herkes, her ad bir kez.
- `UNION ALL` **9** satır döndürür: Hana ve Marek iki oyunda da çalışır, bu yüzden iki kez görünürler.
- `INTERSECT` yalnızca **Hana Kim ve Marek Nowak**'ı döndürür; iki oyunda da olan iki kişi onlar.

### 5. Adım — `EXCEPT`

```sql
-- file: 05_except.sql
-- Day 19 / step 5: EXCEPT subtracts one result set from another

-- all employees EXCEPT the people who have an assignment = who is on no project?
SELECT full_name
FROM employees
EXCEPT
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id
ORDER BY full_name;
```

- `EXCEPT`, `assignments` içinde görünen kişileri bütün çalışanlar listesinden çıkarır. Sonuç, 19. Gün'deki `NOT EXISTS` ve 17. Gün'deki anti-join ile aynı **8** kişidir.
- Artık "eşi olmayan kim?" diye sormanın üç yolu var: `LEFT JOIN … IS NULL`, `NOT EXISTS` ve `EXCEPT`. Üçü de burada doğrudur. Alt sorgu sütunu NULL olabiliyorsa kaçınman gereken yol `NOT IN`'dir.
- Küme işlemleri bütün satırları küme gibi karşılaştırır; `ALL` yazmadıkça kopyalar kaybolur.

---

## 🚫 Bilerek hata yaptıran ya da şaşırtan üç sorgu

Listede `NULL` varken `NOT IN`:

```sql
SELECT full_name
FROM employees
WHERE employee_id NOT IN (SELECT manager_id FROM employees)
ORDER BY full_name;
```

- Hata mesajı yok — sadece **sıfır satır**. Emre'nin `manager_id` değeri NULL'dır, bu yüzden her çalışan için `employee_id <> NULL` bilinmiyor olur ve `WHERE` yalnızca doğru satırları tutar. `NOT EXISTS`, `EXCEPT` kullan ya da alt sorguda NULL'ları dışarıda bırak.

Birden çok satır döndüren skaler alt sorgu:

```sql
SELECT full_name, salary
FROM employees
WHERE salary > (SELECT salary FROM employees)
ORDER BY full_name;
```

- PostgreSQL reddeder: *more than one row returned by a subquery used as an expression*. `>` işaretinden sonra SQL tek bir değer bekler; bu yüzden `avg(salary)` kullan ya da tam bir satır bırakan bir koşul ekle.

Sütun sayıları farklı iki kümeyle küme işlemi:

```sql
SELECT full_name FROM employees
EXCEPT
SELECT employee_id, full_name FROM employees;
```

- PostgreSQL reddeder: *each EXCEPT query must have the same number of columns*. `UNION`, `INTERSECT` ve `EXCEPT` sütunları sıraya göre eşleştirir; iki tarafın şekli aynı olmalıdır.

---

## 🔍 Bir şey eksik — bilerek

Emre, "hiçbir projede olmayan kim?" için yazılan uzun sorguya ve 17. Gün'deki yönetici zincirine bakıyor. İki soru kalıyor: uzun bir sorguya **ad verip** tekrar tekrar yazmak yerine yeniden kullanabilir miyiz? Ve bir sorgu bir hiyerarşide **yukarı ya da aşağı** yürüyebilir mi — yalnızca bir yönetici değil, Emre'den en yeni stajyere kadar bütün zincir?

Bu, **20. Gün** demek: ortak tablo ifadeleri (`WITH`) ve özyinelemeli CTE'ler.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. <code>WHERE salary &gt; (SELECT salary FROM employees)</code> neden hata verir?</summary>

İç sorgu birçok satır döndürür, ama skaler alt sorgu tek bir değer döndürmelidir. <code>(SELECT avg(salary) FROM employees)</code> gibi bir toplama kullan ya da tek satır bırakan bir koşul ekle.
</details>

<details>
<summary>2. <code>employee_id NOT IN (SELECT manager_id FROM employees)</code> hiç satır döndürmüyor. Neden?</summary>

<code>manager_id</code> listesinde NULL var (Emre'nin). <code>x NOT IN (..., NULL)</code> hiçbir zaman doğru olmaz: <code>x &lt;&gt; NULL</code> bilinmiyor sonucunu verir. Alt sorguda NULL'ı dışarıda bırak ya da <code>NOT EXISTS</code> / <code>EXCEPT</code> kullan.
</details>

<details>
<summary>3. İki sorgu Moonlit Harbor'dakileri ve Paper Kites'tekileri listeliyor. <code>UNION</code> ile <code>UNION ALL</code> arasındaki fark nedir?</summary>

<code>UNION</code> kopya satırları siler, bu yüzden 7 kişi döndürür. <code>UNION ALL</code> iki kopyayı da tutar; Hana ve Marek iki kez görünür ve 9 satır döner.
</details>

<details>
<summary>4. 4. adımda <code>INTERSECT</code> hangi kişileri döndürür?</summary>

Yalnızca Hana Kim ve Marek Nowak'ı; çünkü iki sonuç kümesinde de görünen iki kişi onlar.
</details>

</div>

---

## 🧩 Görev (isteğe bağlı, kodlayanlar için)

> **Hana:** Listeyi saklayabileceğim bir tablo olarak ver: hiçbir projede olmayan herkes, çalıştığı departmanla birlikte.

Önce bütün adımları çalıştır, sonra:

1. `no_project` adında bir tablo oluştur; sütunları `full_name` ve `department_name` olsun.
2. İçinde **ataması olmayan tam 8 çalışan** bulunsun, her kişi bir kez.
3. Departman adları `QA` gibi gerçek adlar olsun, id değil.

<details>
<summary>İpuçları</summary>

1. `employees` tablosundan başla ve `WHERE NOT EXISTS (SELECT 1 FROM assignments AS a WHERE a.employee_id = e.employee_id)` kullan.
2. `department_name` için `departments` tablosuyla birleştir.
3. `CREATE TABLE no_project AS SELECT …` sorgudan tablo oluşturur.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day19-subqueries-and-set-operations/01_scalar_subquery.sql
```

PowerShell (`<` yoktur, bu yüzden dosya borulanır):

```powershell
Get-Content days/day19-subqueries-and-set-operations/01_scalar_subquery.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

`02_…` ile `05_…` arasındakiler için tekrarla. (Önce 1. ile 18. Günleri çalıştır.)
</details>

---

**Sözlük:** alt sorgu · skaler alt sorgu · ilişkili alt sorgu · `IN` / `NOT IN` · `EXISTS` / `NOT EXISTS` · `UNION` · `UNION ALL` · `INTERSECT` · `EXCEPT`

**Sıradaki:** 20. Gün — bir sorguya ad vermek ve hiyerarşide yürümek: CTE'ler ve özyinelemeli CTE'ler.
