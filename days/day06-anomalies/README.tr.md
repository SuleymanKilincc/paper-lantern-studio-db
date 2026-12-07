# 6. Gün — Tekrar eden veri ve anomaliler

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** aynı bilgiyi birçok satıra yazmak neden başa dert açar (üç **anomali**) ve o bilgiye kendi tablosunu vermek bunu nasıl çözer.

**Bugünkü kod:** sekiz kısa adım ve bilerek yaşanan iki hata.

---

## 🔁 5. Günü hatırla

- **Yabancı anahtar**, başka bir tablodaki satırı gösteren bir sayı tutar.
- Bir departmanın adını **bir kez** değiştir, içindeki herkes yeni adı görür.
- `job_title` ise hâlâ düz metin; her kişi için yeniden yazılıyor. Bugün bunun bedeli çıkıyor.

---

## 📖 Hikâye

Ingrid ilk maaş bordrosunu hazırlıyor.

> **Ingrid:** Veritabanı **bir** programcımız olduğunu söylüyor. Ben iki kişiye ödeme yapıyorum.
>
> **Marek:** İmkânsız. Kenji'yi ben ekledim. Gece geç saatti ama ekledim.
>
> **Emre:** İşte burada. "Programer", tek m ile. Veritabanı için bu başka bir iş.
>
> **Ingrid:** Yani unvana göre alınan her toplam yanlış ve hiçbir şey bizi uyarmadı mı?
>
> **Emre:** Uyaramazdı. Veritabanına hangi unvanların var olduğunu hiç söylemedik.

---

## 🧱 Tekrar eden veri

Aynı bilgi birçok yerde saklanıyorsa buna **veri tekrarı** (redundancy) denir. Beraberinde **anomali** adı verilen üç tür sorun getirir:

| Anomali | Ne ters gider | Bizim tablomuzda |
|---------|---------------|------------------|
| **Güncelleme** | Tek bir bilgi birçok satırda değişmeli; biri atlanırsa satırlar birbirini tutmaz | "Artist" unvanının adını değiştirmek |
| **Silme** | Bir şeyi silmek başka bir bilgiyi de yok eder | Son ses tasarımcısı ayrılır, "Sound Designer" da gider |
| **Ekleme** | Bir bilgi, başka bir şey var olmadan saklanamaz | Henüz kimsenin yapmadığı yeni bir iş |

Bir arkadaşının telefon numarasının beş ayrı deftere yazıldığını düşün. Numara değişince dördünü bulursun. Tek bir rehber olsa ve geri kalan her yerde yalnızca "Ada'yı ara" yazsa bu sorun olmazdı.

Çaresi dünkü hamleyle aynı: **bilgiye kendi tablosunu ver, bir kez yaz ve onu göster.**

---

## 🛠️ Kuralım

Önce her sorunu yaşayacağız (`BEGIN … ROLLBACK` içinde, yani hiçbir şey zarar görmez), sonra tasarımı düzelteceğiz.

### 1. Adım — Ingrid'in sorusu

```sql
-- file: 01_count_titles.sql
-- Day 6 / step 1: how many people hold each job?
SELECT job_title, count(*) AS people
FROM employees
GROUP BY job_title
ORDER BY job_title;
```

- `GROUP BY job_title` aynı unvanlı satırları bir yığında toplar, `count(*)` her yığını sayar. (Ayrıntısı **18. Günde**.)
- `Programer` ile `Programmer` iki ayrı yığın. Veritabanı harfleri karşılaştırır, anlamları değil.

### 2. Adım — güncelleme anomalisi

```sql
-- file: 02_update_anomaly.sql
-- Day 6 / step 2: rename a job, but miss a row (then we undo it)
BEGIN;
UPDATE employees SET job_title = '2D Artist' WHERE full_name = 'Hana Kim';

SELECT full_name, job_title
FROM employees
WHERE department_id = 7
ORDER BY employee_id;

ROLLBACK;
```

- Stüdyo "Artist" unvanının adını değiştirmek istedi. Yalnızca Hana'nın satırı değişti; aynı işi yapan iki kişinin artık farklı unvanı var.

### 3. Adım — silme anomalisi

```sql
-- file: 03_delete_anomaly.sql
-- Day 6 / step 3: remove one person, lose a whole fact (then we undo it)
BEGIN;
DELETE FROM employees WHERE full_name = 'Lucas Moreau';

SELECT DISTINCT job_title FROM employees ORDER BY job_title;

ROLLBACK;
```

- `DISTINCT` her unvanı bir kez gösterir.
- Yalnızca bir kişiyi silmek istedik; stüdyo "Sound Designer" diye bir iş olduğunu bile unuttu.

**Ekleme anomalisi** bunun aynadaki hâli: stüdyo bir Producer işe almayı planlıyor ama o işi yapan biri olmadan "Producer" yazacak bir yer yok.

### 4. Adım — unvan tablosu

```sql
-- file: 04_create_jobs.sql
-- Day 6 / step 4: every job title gets exactly one row
CREATE TABLE jobs (
    job_id     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    job_title  VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO jobs (job_title) VALUES
    ('Programmer'),
    ('Game Designer'),
    ('Artist'),
    ('Sound Designer'),
    ('QA Lead'),
    ('Accountant'),
    ('Producer');

SELECT * FROM jobs ORDER BY job_id;
```

- Artık her unvanın **tek satırı** ve kendi birincil anahtarı var. Böyle tablolara çoğu zaman **başvuru tablosu** (lookup table) denir.
- `NOT NULL UNIQUE` şu demek: unvan zorunlu ve hiçbir unvan iki kez geçemez. Yarın tamamen bu tür kurallarla ilgili.
- `Producer`'ı henüz kimse yapmadığı hâlde listede: ekleme anomalisi ortadan kalktı.

### 5. Adım — unvanları göster

```sql
-- file: 05_link_employees.sql
-- Day 6 / step 5: point every employee at a job
ALTER TABLE employees ADD COLUMN job_id INTEGER REFERENCES jobs (job_id);

UPDATE employees AS e
SET job_id = j.job_id
FROM jobs AS j
WHERE j.job_title = e.job_title;

SELECT full_name, job_title, job_id FROM employees ORDER BY employee_id;
```

- `ALTER TABLE … ADD COLUMN`, içinde satır olan bir tabloya yabancı anahtar ekler.
- `UPDATE … FROM jobs` onu doldurur: her çalışan aynı unvanlı işle eşleştirilir.
- Yedi satır eşleşti. **Kenji eşleşmedi**: "Programer" diye yazılan bir iş yok, bu yüzden `job_id`'si NULL. Yazım hatasının saklanacak yeri kalmadı.

### 6. Adım — eşleşmeyeni düzelt

```sql
-- file: 06_fix_the_typo.sql
-- Day 6 / step 6: the row that matched nothing
UPDATE employees
SET job_id = (SELECT job_id FROM jobs WHERE job_title = 'Programmer')
WHERE full_name = 'Kenji Watanabe';

SELECT full_name FROM employees WHERE job_id IS NULL;
```

- Parantez içindeki sorgu "Programmer"ın id'sini bulur; sayıyı elle yazmamış oluruz.
- Son sorgu **hiç satır döndürmez**: artık herkesin bir işi var.

### 7. Adım — kopyaları kaldır

```sql
-- file: 07_drop_old_column.sql
-- Day 6 / step 7: remove the copies
ALTER TABLE employees ALTER COLUMN job_id SET NOT NULL;
ALTER TABLE employees DROP COLUMN job_title;

SELECT * FROM employees ORDER BY employee_id;
```

- `SET NOT NULL`: bundan sonra kimse işsiz (unvansız) işe alınamaz.
- `DROP COLUMN` eski metin sütununu **verisiyle birlikte** siler. Bunu ancak her satırın numarasını aldığını kontrol ettikten sonra yaptık.

### 8. Adım — tekrar sor

```sql
-- file: 08_count_again.sql
-- Day 6 / step 8: ask the first question again
SELECT j.job_title, count(e.employee_id) AS people
FROM jobs AS j
LEFT JOIN employees AS e ON e.job_id = j.job_id
GROUP BY j.job_id, j.job_title
ORDER BY j.job_id;
```

- İki programcı. Ingrid bordroyu çalıştırabilir.
- `LEFT JOIN` kimsenin yapmadığı işleri de tutar; `Producer` bu yüzden `0` gösterir. (**17. Gün**.)

### Yazım hatasının gidecek yeri yok *(ikisi de bilerek hata verir)*

Bir çalışanı var olmayan bir işe bağla:

```sql
UPDATE employees SET job_id = 99 WHERE full_name = 'Kenji Watanabe';
```

Zaten var olan bir unvanı tekrar ekle:

```sql
INSERT INTO jobs (job_title) VALUES ('Programmer');
```

- Dürüst bir sınır: birinin "Programer" diye *yeni* bir iş eklemesini hiçbir şey engellemez. Ama artık iş eklemek, herkesin okuyabildiği kısa bir listede bilerek yapılan bir hareket; birinin adını yazarken olan bir yan etki değil.

---

## 🔍 Bir şey eksik — bilerek

Hâlâ adı olmayan bir çalışan ya da katı `-4` olan bir departman ekleyebilirsin. Veritabanı bunların saçma olduğunu henüz bilmiyor. **7. Gün** ona öğretiyor.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Bir unvanın adı değiştiriliyor ama eski unvanlı bir satır atlanıyor. Bunun adı ne?</summary>

**Güncelleme anomalisi**: aynı bilgi birçok satırda duruyor ve kopyalar artık birbirini tutmuyor.
</details>

<details>
<summary>2. Unvanlar yalnızca <code>employees</code> içinde duruyor. Henüz kimsenin yapmadığı bir işi nasıl kaydedersin?</summary>

Sahte bir çalışan uydurmadan kaydedemezsin. Bu **ekleme anomalisi**.
</details>

<details>
<summary>3. "Programer" yazım hatası artık bir çalışanın başına neden gelemez?</summary>

Çalışanlar `jobs` içinde var olması gereken bir sayı tutar. Unvanın kendisi yalnızca bir kez yazılır.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

1. "Artist"in adı artık **2D Artist**. Herkes için tek bir `UPDATE` ile değiştir.
2. Stüdyo bir **Composer** (besteci) almayı planlıyor. Henüz kimse yapmasa da işi bugün kaydet.
3. İkinci bir `Producer` unvanı eklemeyi dene. Seni hangi kural durdurur?
4. Birisinin "birleştirme yapmayalım" diye `employees`'e `department_name` sütunu eklediğini düşün. Hangi anomaliler geri gelir?

<details>
<summary>İpuçları</summary>

1. `UPDATE jobs SET job_title = '2D Artist' WHERE job_title = 'Artist';`
2. `INSERT INTO jobs (job_title) VALUES ('Composer');`
3. `UNIQUE`.
4. Üçü de, en başta güncelleme anomalisi: bir departmanın adını değiştirmek yine her çalışan satırını değiştirmek demek olur.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day06-anomalies/01_count_titles.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day06-anomalies/01_count_titles.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `08_…`'ye kadar tekrar et. (Önce 1'den 5'e kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** veri tekrarı · güncelleme anomalisi · ekleme anomalisi · silme anomalisi · başvuru tablosu · `DROP COLUMN`

**Sıradaki:** 7. Gün — kısıtlar ve ilk işe alım dalgası. Priya bir şeyleri bozmak için sabırsızlanıyor.
