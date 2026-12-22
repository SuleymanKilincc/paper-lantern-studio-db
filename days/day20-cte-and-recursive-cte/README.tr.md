# 20. Gün — CTE'ler ve özyinelemeli CTE: Emre'den aşağı hiyerarşi

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** `WITH` ile bir sorguya nasıl ad vereceğini (bir **CTE**) ve **özyinelemeli bir CTE**'nin yönetici hiyerarşisinde Emre'den en yeni çalışana kadar nasıl aşağı indiğini — ve tek bir zincirde nasıl yukarı çıktığını.

**Bugünkü kod:** dört adım ve bilerek yapılan üç hata.

---

## 🔁 17., 18. ve 19. Günleri hatırla

- 17. Gün: `employees.manager_id`, `employees.employee_id` sütununa geri işaret eder: tek bir tablo iki rol oynar.
- 18. Gün: `GROUP BY`, bir sonucu her grup için tek satıra indirir.
- 19. Gün: alt sorgu, başka bir sorgunun içindeki sorgudur. Bugün bir alt sorguya **ad** veriyoruz.

---

## 📖 Hikâye

Stüdyoda artık üç kademe insan var ve Emre bütün şekli tek seferde görmek istiyor.

> **Emre:** Stüdyoyu tek bir ağaç gibi görmek istiyorum; benden en yeni çalışana kadar. Yalnızca "yöneticim kim?" değil — bütün yol.
>
> **Hana:** Peki kaç kademe derine iniyoruz? Senden iki adım uzakta kaç kişi var?
>
> **Marek:** Kendi kendini çağıran bir sorgu mu? Bu bir özellik değil, hata gibi duruyor.
>
> **Emre:** Sonu gelmeyen bir döngü değil. En tepedeki kişiyle başla. Sonra yöneticisi sonuçta zaten bulunan herkesi ekle. Bir turda yeni kimse gelmezse durur.
>
> **Priya:** Bir de sorgu uzamadan parçalara ad verebiliyor muyuz?
>
> **Emre:** Evet: `WITH`. Ad yalnızca o tek ifade boyunca yaşar.

---

## 🧠 Adlandırılmış sorgu ve ağaçta yürüyen sorgu

![Emre'den 2. kademeye inen yönetici hiyerarşisi](org-tree.tr.svg)

Bir **CTE** (ortak tablo ifadesi), `WITH`'dan sonra yazılan ve ardından gelen ifadede tablo gibi kullanılan bir sorgudur. Veritabanında saklanmaz; o ifade bitince kaybolur.

**Özyinelemeli bir CTE**'nin `UNION ALL` ile birleşen iki parçası vardır:

1. **başlangıç (anchor)**: başlangıç satırları (burada yöneticisi olmayan tek kişi, Emre);
2. **özyinelemeli üye**: CTE'ye geri başvuran ve sonraki kademeyi ekleyen sorgu (yöneticisi bir önceki turda bulunan herkes).

Veritabanı, özyinelemeli üyeyi yeni satır üretmeyi bırakana kadar tekrarlar.

---

## 🛠️ Adımlar

### 1. Adım — `WITH` bir sorguya ad verir

```sql
-- file: 01_cte.sql
-- Day 20 / step 1: WITH gives a query a name; the name lives for one statement
WITH dept_payroll AS (
    SELECT d.department_name,
           count(e.employee_id) AS people,
           sum(e.salary)        AS known_payroll
    FROM departments AS d
    LEFT JOIN employees AS e ON e.department_id = d.department_id
    GROUP BY d.department_name
)
SELECT department_name, people, known_payroll
FROM dept_payroll
WHERE people >= 3
ORDER BY known_payroll DESC NULLS LAST, department_name;
```

- `dept_payroll`, 18. Gün'deki raporun adlandırılmış hâlidir. Ondan sonraki `SELECT`, bu adı bir tablo gibi okur.
- Sonuçta en az üç kişisi olan üç departman, bilinen maaş toplamına göre sıralıdır: QA (`10600`), Art (`6200`) ve Programming (`5800`).
- Ad yalnızca bu tek ifade boyunca vardır. Sonraki bir sorgu `dept_payroll` adını göremez; aşağıdaki hatalardan biri budur.

### 2. Adım — özyinelemeli org chart

```sql
-- file: 02_recursive_org_chart.sql
-- Day 20 / step 2: a recursive CTE starts at the top and walks down the hierarchy
WITH RECURSIVE org AS (
    -- anchor: the one person with no manager (level 0)
    SELECT employee_id, full_name, manager_id,
           0 AS level,
           full_name::text AS path
    FROM employees
    WHERE manager_id IS NULL

    UNION ALL

    -- recursive member: everyone whose manager is already in org
    SELECT e.employee_id, e.full_name, e.manager_id,
           o.level + 1,
           o.path || ' > ' || e.full_name
    FROM employees AS e
    JOIN org AS o ON e.manager_id = o.employee_id
)
SELECT level,
       repeat('  ', level) || full_name AS person,
       path
FROM org
ORDER BY path;
```

- **Başlangıç üyesi**, `manager_id IS NULL` olan tek çalışan Emre'yi `level = 0` ile bulur. `path` değeri yalnızca onun adıyla başlar.
- **Özyinelemeli üye**, `employees` tablosunu `e.manager_id = o.employee_id` koşuluyla `org` ile birleştirir: yöneticisi sonuçta zaten bulunan herkesi bulur. `level` değerine 1 ekler, adı `path` sonuna ekler.
- **15** kişinin tamamını döndürür: seviye 0'da 1 kişi, seviye 1'de 8 doğrudan çalışan, seviye 2'de 6 kişi. `repeat('  ', level)` her kademeyi girintileyerek ağacı okunur kılar.
- `path`'e göre sıralamak her yöneticinin dalını bir arada tutar; `employees` tablosunda sabit bir sıra olmasa bile.

### 3. Adım — aynı desen yukarı doğru

```sql
-- file: 03_manager_chain.sql
-- Day 20 / step 3: the same pattern upwards: start at one person and follow manager_id to the top
WITH RECURSIVE chain AS (
    -- anchor: the person we start from
    SELECT employee_id, full_name, manager_id, 0 AS steps_up
    FROM employees
    WHERE full_name = 'Tomas Novak'

    UNION ALL

    -- recursive member: the manager of the person we reached in the previous step
    SELECT m.employee_id, m.full_name, m.manager_id, c.steps_up + 1
    FROM employees AS m
    JOIN chain AS c ON m.employee_id = c.manager_id
)
SELECT steps_up, full_name
FROM chain
ORDER BY steps_up;
```

- Başlangıç artık **tek bir kişi**: Tomas Novak. Özyinelemeli üye, `employees` tablosunu `m` (yönetici) takma adıyla o ana kadar bulunan satırlara `m.employee_id = c.manager_id` koşuluyla bağlar.
- Tomas → Priya → Emre diye yukarı çıkar ve durur: Emre'nin `manager_id` değeri `NULL`'dır ve hiçbir çalışanla eşleşmez.
- `steps_up` değerleri 0, 1 ve 2 olan üç satır. Aynı özyinelemeli desen iki yönde de çalışır; yalnızca birleştirme ve başlangıç satırı değişir.
- Yürüyüş, bir `NULL`'a ulaştığı için biter. İki kişi birbirinin yöneticisi olsaydı (17. Günün `CHECK`'i bunu önleyemez), ikisinden birinden yukarı yürümek hiç durmazdı. Gerçek hiyerarşiler böyle döngülere karşı bir önlem ister.

### 4. Adım — hiyerarşiyi tablo gibi kullanmak

```sql
-- file: 04_levels_and_teams.sql
-- Day 20 / step 4: use the recursive result like a table and summarize it with GROUP BY
WITH RECURSIVE org AS (
    SELECT employee_id, full_name, 0 AS level
    FROM employees
    WHERE manager_id IS NULL

    UNION ALL

    SELECT e.employee_id, e.full_name, o.level + 1
    FROM employees AS e
    JOIN org AS o ON e.manager_id = o.employee_id
)
SELECT level, count(*) AS people
FROM org
GROUP BY level
ORDER BY level;
```

- Özyinelemeli sorgu normal bir sonuç kümesi üretir; bu yüzden dış sorgu, herhangi bir tabloda olduğu gibi `GROUP BY level` yapabilir.
- Cevap: seviye 0'da 1 kişi, seviye 1'de 8, seviye 2'de 6. Hana artık stüdyonun ne kadar derin olduğunu tek bakışta görebilir.

---

## 🚫 Bilerek hata yaptıran üç sorgu

`WITH RECURSIVE` yerine `WITH` ile yazılmış özyinelemeli sorgu:

```sql
WITH org AS (
    SELECT employee_id, full_name, manager_id, 0 AS level
    FROM employees
    WHERE manager_id IS NULL
    UNION ALL
    SELECT e.employee_id, e.full_name, e.manager_id, o.level + 1
    FROM employees AS e
    JOIN org AS o ON e.manager_id = o.employee_id
)
SELECT * FROM org;
```

- PostgreSQL şöyle der: *relation "org" does not exist* ve `WITH RECURSIVE` kullanmayı öneren bir ipucu ekler. `RECURSIVE` olmadan bir CTE kendine başvuramaz; `org` adı kendi tanımının içinde görünmez.

Başlangıç üyesinin içinde özyinelemeli başvuru:

```sql
WITH RECURSIVE org AS (
    SELECT e.employee_id, e.full_name, 0 AS level
    FROM employees AS e
    JOIN org AS o ON e.manager_id = o.employee_id
    UNION ALL
    SELECT e.employee_id, e.full_name, o.level + 1
    FROM employees AS e
    JOIN org AS o ON e.manager_id = o.employee_id
)
SELECT * FROM org;
```

- PostgreSQL reddeder: *recursive reference to query "org" must not appear within its non-recursive term*. Başlangıç üyesi CTE'yi okumadan başlayabilmelidir; yalnızca `UNION ALL`'dan sonraki parça CTE'ye geri başvurabilir.

CTE adını sonraki bir ifadede kullanmak:

```sql
SELECT * FROM dept_payroll ORDER BY department_name;
```

- PostgreSQL şöyle der: *relation "dept_payroll" does not exist*. CTE saklanan bir tablo değildi; adı yalnızca `WITH`'dan sonraki tek ifade boyunca yaşadı.

---

## 🔍 Bir şey eksik — bilerek

Sıradaki gün **işe alım dalgası** ve yönetim yarına kadar üç aylık bir rapor istiyor: her departmanda insanları sırala, satırları numaralandır, her satırı bir öncekiyle karşılaştır ve biriken toplamı göster — **satırları gruplara indirmeden**.

`GROUP BY` bunu yapamaz: birçok satırı tek satıra çevirir. Her satırı görünür tutarken bir satır kümesi üzerinde hesap yapmanın bir yoluna ihtiyacımız var. Bu, **21. Gün** demek: pencere fonksiyonları, `RANK`, `ROW_NUMBER`, `LAG` ve biriken toplamlar.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Bir <code>WITH</code> ifadesindeki <code>dept_payroll</code> adı ne kadar yaşar?</summary>

Yalnızca <code>WITH</code>'dan sonra gelen tek ifade boyunca. CTE geçici olarak adlandırılmış bir sorgudur, saklanan bir tablo değil.
</details>

<details>
<summary>2. Özyinelemeli bir CTE'de <code>UNION ALL</code> ile birleşen iki parça nedir?</summary>

Başlangıç (anchor) satırları ve CTE'ye geri başvurarak sonraki kademeyi üreten özyinelemeli üye. Başlangıç ilk satırları üretir; özyinelemeli üye yeni satır gelmeyinceye kadar onları <code>employees</code> ile birleştirir.
</details>

<details>
<summary>3. Org chart sorgusu neden <code>UNION</code> değil de <code>UNION ALL</code> kullanıyor?</summary>

Her tur yeni insanlar bulur, yani silinecek tekrar yoktur. <code>UNION ALL</code> satırları olduğu gibi ekler; özyinelemeli CTE'de <code>UNION</code> da kullanılabilir, ama olmayan tekrarları aramak için boşuna iş yapar.
</details>

<details>
<summary>4. Özyinelemeli org chart'ta hangi satırlar <code>level = 2</code> olur?</summary>

Emre'ye bağlı birine bağlı olan altı kişi: Deniz, Sofia, Lucas, Chloe, Tomas ve Yuki. Emre seviye 0'dır, sekiz doğrudan çalışanı seviye 1'dir.
</details>

</div>

---

## 🧩 Görev (isteğe bağlı, kodlayanlar için)

> **Emre:** Bütün hiyerarşiyi tek bir tabloya koy: her kişi, yöneticisinin adı ve benden kaç adım uzakta olduğu.

Önce bütün adımları çalıştır, sonra:

1. `org_levels` adında bir tablo oluştur; sütunları `full_name`, `manager` ve `level` olsun.
2. İçinde **her çalışan tam olarak bir kez** bulunsun.
3. Yöneticinin id'sini değil **adını** yaz. En tepedeki kişi için `manager` `NULL` olur. Emre seviye 0, doğrudan çalışanları seviye 1, geri kalan herkes seviye 2'dir.

<details>
<summary>İpuçları</summary>

1. 2. adımdaki özyinelemeli CTE ile başla, ama CTE içinde `manager_id` sütununu da tut.
2. Özyinelemeli CTE'den sonra yönetici id'sini ada çevirmek için `LEFT JOIN employees AS m ON m.employee_id = o.manager_id` kullan.
3. `CREATE TABLE org_levels AS WITH RECURSIVE org AS (…) SELECT …` sorgudan tablo oluşturur.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day20-cte-and-recursive-cte/01_cte.sql
```

PowerShell (`<` yoktur, bu yüzden dosya borulanır):

```powershell
Get-Content days/day20-cte-and-recursive-cte/01_cte.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

`02_…` ile `04_…` arasındakiler için tekrarla. (Önce 1. ile 19. Günleri çalıştır.)
</details>

---

**Sözlük:** CTE (ortak tablo ifadesi) · `WITH` · özyinelemeli CTE · `WITH RECURSIVE` · başlangıç (anchor) üyesi · özyinelemeli üye · `UNION ALL` · seviye ve yol

**Sıradaki:** 21. Gün — pencere fonksiyonları: `RANK`, `ROW_NUMBER`, `LAG` ve biriken toplamlar.
