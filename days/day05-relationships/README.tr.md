# 5. Gün — İlişkiler: yabancı anahtar, 1:N

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** bir tablodaki satırın başka bir tablodaki satırı nasıl gösterdiği (**yabancı anahtar**), **bire-çok** ne demek ve veritabanının bu okları nasıl dürüst tuttuğu.

**Bugünkü kod:** altı kısa adım ve bilerek yaşanan iki hata.

---

## 🔁 4. Günü hatırla

- Her departmanın bir **birincil anahtarı** var: `department_id`; benzersiz, asla NULL.
- Yani "2 numaralı departman" yalnızca tek bir satır demek. Bugün o sayı işe yaramaya başlıyor.

---

## 📖 Hikâye

Stüdyonun sonunda **insanları** var: üç kurucu ve ilk işe alınanlar.

> **Hana:** Kimin hangi departmanda çalıştığını nereye yazacağız?
>
> **Marek:** Kolay. `departments`'a bir "kişiler" sütunu ekleriz.
>
> **Hana:** Art'ta ikimiz varız. Programming'de iki kişi. Gelecek ay on. Kaç sütun olacak?
>
> **Emre:** Tersine çevir. İnsanların kendi tablosu olsun ve her kişi **tek bir sayı** taşısın: departmanının id'si.

---

## 🧱 İlişkiler

![Üç çalışan satırı, numarayla birer departman satırını gösteriyor](relationship.tr.svg)

- **Yabancı anahtar** (foreign key), değerleri başka bir yerde zaten birincil anahtar olarak var olmak zorunda olan sütundur. `employees.department_id` böyle bir sütun: `departments.department_id`'yi gösterir.
- Bu bir **bire-çok (1:N)** ilişkisidir: **bir** departmanın **çok** çalışanı olur, her çalışanın ise **bir** departmanı vardır.
- Yabancı anahtar her zaman **"çok" tarafına** konur: her kişi bir departman yazar. Bir departman bütün çalışanlarını tek bir hücreye asla yazamazdı.

Bir öğrencinin ders programını düşün: her dersin yanında bir **sınıf numarası** vardır. Numara sınıfı bulmaya yeter; sınıf boyansa bile hiçbir programı değiştirmek gerekmez.

Neden departmanın *adını* ve *katını* her çalışan satırına kopyalamıyoruz? Çünkü o zaman tek bir değişiklik birçok yerde yapılmak zorunda kalır ve kopyalar zamanla ayrışır. Yarının dersi bu.

---

## 🛠️ Kuralım

Adımları sırayla çalıştır (web sitesinde **Çalıştır** ya da **Tüm adımları çalıştır**). **Veritabanı panelinde** yeni yabancı anahtar `department_id → departments` olarak görünür ve küçük bir diyagram oku gösterir.

### 1. Adım — gösterebileceğimiz numaralar

```sql
-- file: 01_department_ids.sql
-- Day 5 / step 1: the numbers an employee can point at
SELECT department_id, department_name
FROM departments
ORDER BY department_id;
```

- Bunlar veritabanının 4. Günde verdiği id'ler. (8 eksik: o, kopya Art satırıydı.)

### 2. Adım — insanlar tablosu

```sql
-- file: 02_create_employees.sql
-- Day 5 / step 2: a table of people; department_id must exist in departments
CREATE TABLE employees (
    employee_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name      VARCHAR(100),
    job_title      VARCHAR(50),
    hired_on       DATE,
    department_id  INTEGER REFERENCES departments (department_id)
);
```

- `REFERENCES departments (department_id)`, `department_id`'yi bir **yabancı anahtar** yapar: yalnızca `departments`'ta var olan bir sayıya izin verilir.
- Her tablonun kendi birincil anahtarı da olur: `employee_id`.

### 3. Adım — ilk çalışanlar

```sql
-- file: 03_first_employees.sql
-- Day 5 / step 3: the founders and the first hires
-- (2 = Programming, 3 = Game Design, 7 = Art, 1 = Audio, 6 = QA, 5 = Finance)
INSERT INTO employees (full_name, job_title, hired_on, department_id) VALUES
    ('Emre Aksoy',       'Programmer',     '2026-01-15', 2),
    ('Marek Nowak',      'Game Designer',  '2026-01-15', 3),
    ('Hana Kim',         'Artist',         '2026-01-15', 7),
    ('Kenji Watanabe',   'Programer',      '2026-10-01', 2),
    ('Sofia Herrera',    'Artist',         '2026-10-12', 7),
    ('Lucas Moreau',     'Sound Designer', '2026-11-02', 1),
    ('Priya Raman',      'QA Lead',        '2026-11-09', 6),
    ('Ingrid Johansson', 'Accountant',     '2026-11-16', 5);

SELECT * FROM employees ORDER BY employee_id;
```

- Her satır departmanı için yalnızca bir sayı taşır: ad yok, kat yok.

### 4. Adım — numaraları izle

```sql
-- file: 04_who_works_where.sql
-- Day 5 / step 4: follow each person's number to their department
SELECT e.full_name, d.department_name, d.floor
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
ORDER BY e.employee_id;
```

- `JOIN … ON d.department_id = e.department_id` her kişinin numarasını izleyip eşleşen departman satırını bulur ve ikisini yan yana koyar. **16. Gün** tamamen birleştirmelerle ilgili; bugün yalnızca adın ve katın `departments`'tan geldiğini, bir daha yazılmadığını fark et.

### 5. Adım — bir departman, çok kişi

```sql
-- file: 05_one_to_many.sql
-- Day 5 / step 5: one department, many people
SELECT full_name, job_title
FROM employees
WHERE department_id = 2
ORDER BY employee_id;
```

- `2` numaralı departman iki çalışan satırında geçiyor: 1:N'deki **N** budur.

### 6. Adım — bir kez adını değiştir, herkes görsün

```sql
-- file: 06_rename_once.sql
-- Day 5 / step 6: rename a department once: everyone sees it (then we undo it)
BEGIN;
UPDATE departments SET department_name = 'Design' WHERE department_id = 3;

SELECT e.full_name, d.department_name
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
WHERE d.department_id = 3;

ROLLBACK;
```

- `departments`'ta **tek** bir satırın adını değiştirdik ve `employees`'e hiç dokunmadan Marek'in departmanı birleştirmede değişti.
- `BEGIN … ROLLBACK` (3. Gün) değişikliği yine atar; stüdyonun adları yerinde kalır.

### Ok korunuyor *(ikisi de bilerek hata verir)*

Var olmayan bir departmana işe alım yap:

```sql
INSERT INTO employees (full_name, job_title, hired_on, department_id)
VALUES ('Ghost', 'Tester', '2026-11-20', 99);
```

Hâlâ çalışanı olan bir departmanı kapat:

```sql
DELETE FROM departments WHERE department_id = 2;
```

- PostgreSQL ikisini de reddeder: *violates foreign key constraint*. Hiçbir yeri göstermeyen bir çalışan asla olamaz. Bu garantiye **referans bütünlüğü** (referential integrity) denir.

---

## 🔍 Bir şey eksik — bilerek

3. Adımda Kenji'nin unvanına dikkatlice bak. Bir şey fark ettin mi? Aklında tut: **6. Gün** aynı bilgi tekrar tekrar yazıldığında ne olduğunu anlatıyor.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. <code>REFERENCES departments (department_id)</code> neyi garanti eder?</summary>

`employees` içindeki (NULL olmayan) her `department_id`, `departments` içinde vardır.
</details>

<details>
<summary>2. Bir departmanın çok çalışanı var. Yabancı anahtar hangi tabloya konur?</summary>

`employees`'e, yani "çok" tarafına: her kişi bir departman kaydeder.
</details>

<details>
<summary>3. Hâlâ çalışanı olan bir departmanı silersen ne olur?</summary>

PostgreSQL yabancı anahtar hatasıyla reddeder. (`ON DELETE CASCADE` gibi başka davranışlar da vardır; varsayılan reddetmektir.)
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

1. **Amara Okafor**'u `2026-12-01`'den başlamak üzere `Producer` olarak **Production** departmanına al. Önce departmanın id'sini bul.
2. **Sofia Herrera** **Game Design**'a geçiyor. Tek bir sayıyı değiştir.
3. `100` numaralı departmana birini işe almayı dene ve mesajı oku. Seni ne korudu?
4. Marketing'de hiç çalışan yok. Silinip silinemeyeceğini tahmin et, dene, sonra **Sıfırla**'ya bas.

<details>
<summary>İpuçları</summary>

1. `SELECT department_id FROM departments WHERE department_name = 'Production';` sonra `INSERT INTO employees (full_name, job_title, hired_on, department_id) VALUES ('Amara Okafor', 'Producer', '2026-12-01', <o id>);`
2. `UPDATE employees SET department_id = 3 WHERE full_name = 'Sofia Herrera';`
3. Yabancı anahtar.
4. Evet: onu kimse göstermiyor, silmek kırık bir ok bırakmaz.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day05-relationships/01_department_ids.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day05-relationships/01_department_ids.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `06_…`'ye kadar tekrar et. (Önce 1'den 4'e kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** ilişki · yabancı anahtar · `REFERENCES` · bire-çok (1:N) · referans bütünlüğü · `JOIN` (ilk bakış)

**Sıradaki:** 6. Gün — tekrar eden veri ve anomaliler: stüdyonun kendi programcılarını sayamadığı gün.
