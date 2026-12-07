# 7. Gün — Kısıtlar 🔥

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** veritabanının kendi uyguladığı kurallar nasıl yazılır (**NOT NULL**, **UNIQUE**, **CHECK**, **DEFAULT**) ve tek bir satır kural bozunca bütün `INSERT` komutuna ne olur.

**Bugünkü kod:** altı adım, bilerek yaşanan dört hata ve ilk **stüdyo krizi**.

---

## 🔁 6. Günü hatırla

- Aynı bilgi birçok kez yazılırsa bozulur; ona tek satır ver ve onu göster.
- Üç kuralla zaten tanıştın: **birincil anahtar**, **yabancı anahtar** ve unvanlardaki `NOT NULL UNIQUE`.

---

## 📖 Hikâye

1. işe alım dalgası haftaya geliyor. QA lideri Priya'nın veritabanıyla baş başa bir öğleden sonrası var.

> **Priya:** Adı olmayan, **eksi dördüncü** katta, bütçesi eksi bir departman ekledim. "INSERT 0 1" dedi. Çok kibar.
>
> **Marek:** Kim böyle bir şey yapar ki?
>
> **Priya:** Sen, gece yarısı. İkinci bir "Art" da açtım.
>
> **Hana:** Peki ben şimdi hangi Art'tayım?
>
> **Emre:** Bunların hepsini uygulama da kontrol edebilirdi. Ama uygulama tek kapı değil: betikler var, içe aktarmalar var, Marek var. Kuralları **veritabanının içine** koyacağız; bütün kapılar oraya çıkıyor.

---

## 🧱 Kısıtlar

**Kısıt** (constraint), tabloya bağlı bir kuraldır. Nereden gelirse gelsin her `INSERT` ve `UPDATE` ondan geçmek zorundadır; geçemezse hiçbir şey kaydedilmez.

| Kısıt | Kural | Nerede kullanıyoruz |
|-------|-------|---------------------|
| `NOT NULL` | Değer zorunlu | adlar, işe giriş tarihi |
| `UNIQUE` | İki satır aynı değeri taşıyamaz | departman adı, iş e-postası |
| `CHECK` | Bir koşul yanlış olmamalı | kat, bütçe |
| `PRIMARY KEY` | `NOT NULL` + `UNIQUE`, tabloda bir tane | her id (4. Gün) |
| `REFERENCES` | Değer karşı tarafta var olmalı | departman, unvan (5–6. Gün) |

`DEFAULT` bir yasak değil yardımcıdır: sen bir şey vermezsen kullanılacak değer.

Kapıdaki görevliyi düşün. Hangi sokaktan geldiğin önemli değil; herkes aynı kapıda aynı bileti gösterir.

---

## 🛠️ Kuralım

**Veritabanı panelinde** eklediğin her kural tablosunun altında görünür. Tipin yanındaki `!` işareti `NOT NULL` demektir.

### 1. Adım — bugün neler kabul ediliyor?

```sql
-- file: 01_anything_goes.sql
-- Day 7 / step 1: what does the database accept today? (then we undo it)
BEGIN;
INSERT INTO departments (department_name, floor, budget) VALUES
    (NULL,  -4, -500.00),
    ('Art',  2,    0.00);

SELECT * FROM departments ORDER BY department_id;

ROLLBACK;
```

- -4. kattaki adsız departman da ikinci "Art" da içeri giriyor. Veritabanı yalnızca kendisine söylenen kuralları uygular.
- `ROLLBACK` onları geri alır. Yine de 10 ve 11 numaraları harcandı (4. Gün: identity geri sarmaz).

### 2. Adım — zorunlu değerler

```sql
-- file: 02_not_null.sql
-- Day 7 / step 2: some values are required
ALTER TABLE departments ALTER COLUMN department_name SET NOT NULL;
ALTER TABLE employees ALTER COLUMN full_name SET NOT NULL;
ALTER TABLE employees ALTER COLUMN hired_on SET NOT NULL;
ALTER TABLE employees ALTER COLUMN department_id SET NOT NULL;
```

- `SET NOT NULL` ancak mevcut hiçbir satır kuralı bozmuyorsa çalışır. Bozan olsaydı PostgreSQL reddederdi, önce veriyi düzeltmen gerekirdi.

### 3. Adım — tekrar edemeyen değerler

```sql
-- file: 03_unique.sql
-- Day 7 / step 3: some values may not repeat
ALTER TABLE departments ADD CONSTRAINT department_name_unique UNIQUE (department_name);

ALTER TABLE employees ADD COLUMN work_email VARCHAR(100) UNIQUE;

UPDATE employees SET work_email = 'kenji@paperlantern.example' WHERE full_name = 'Kenji Watanabe';
UPDATE employees SET work_email = 'priya@paperlantern.example' WHERE full_name = 'Priya Raman';

SELECT full_name, work_email FROM employees ORDER BY employee_id;
```

- `ADD CONSTRAINT department_name_unique` kurala bir ad verir; hata mesajı neyin bozulduğunu söyler.
- Altı kişinin henüz e-postası yok ve buna izin var: `UNIQUE` iki NULL'u eşit saymaz (2. Gün: NULL "bilinmiyor" demektir).

### 4. Adım — anlamlı olması gereken değerler

```sql
-- file: 04_check.sql
-- Day 7 / step 4: some values must make sense
ALTER TABLE departments ADD CONSTRAINT floor_exists CHECK (floor BETWEEN 1 AND 3);
ALTER TABLE departments ADD CONSTRAINT budget_not_negative CHECK (budget >= 0);

SELECT department_name, floor, budget FROM departments ORDER BY department_id;
```

- `CHECK (…)` satırla ilgili herhangi bir koşul tutabilir.
- Audio'nun bütçesi hâlâ NULL ve geçti: `NULL >= 0` *bilinmiyor* demektir, `CHECK` yalnızca kesin *yanlış*ı reddeder.

### 5. Adım — değer verilmezse

```sql
-- file: 05_default.sql
-- Day 7 / step 5: a value to use when none is given (then we remove the test row)
ALTER TABLE employees ALTER COLUMN hired_on SET DEFAULT CURRENT_DATE;

INSERT INTO employees (full_name, department_id, job_id)
VALUES ('Test Person', 2, 1)
RETURNING full_name, hired_on;

DELETE FROM employees WHERE full_name = 'Test Person';
```

- `INSERT` komutu `hired_on`'dan hiç söz etmedi, bu yüzden bugünün tarihi yazıldı. `RETURNING` gerçekte ne saklandığını gösterir. Sonra deneme satırını siliyoruz; 9 numaralı çalışan id'si harcandı (yine 4. Gün).

### Priya yine deniyor *(üçü de bilerek hata verir)*

```sql
INSERT INTO departments (department_name, floor, budget) VALUES ('Art', 2, 0);
```

```sql
INSERT INTO departments (department_name, floor, budget) VALUES ('Basement', -4, 1000);
```

```sql
INSERT INTO employees (department_id, job_id) VALUES (2, 1);
```

- Her mesajı oku: bozulan kuralın adını söylüyor. İyi bir kısıt adı bedava bir hata mesajıdır.

---

## 🔥 Kriz: 1. işe alım dalgası

1 Aralık'ta üç kişi başlıyor. Liste aceleyle yazıldı:

> **Marek:** Tamam! Üçü tek komutta. Mateus Programming'e, yani 22 numaralı departmana.
>
> **Emre:** O **2** numara.

```sql
INSERT INTO employees (full_name, hired_on, department_id, job_id) VALUES
    ('Amara Okafor', '2026-12-01',  9, 7),
    ('Mateus Silva', '2026-12-01', 22, 1),
    ('Deniz Yilmaz', '2026-12-01',  7, 3);
```

- Yabancı anahtar `22` numaralı departmanı yakalar. Ama panele bak: satırları sorunsuz olan Amara ve Deniz de **eklenmedi**.
- Bir komut **ya tamamen gerçekleşir ya hiç**. Yarım bir işe alım listesi hiç olmamasından kötü olurdu: kimin eksik kaldığını bilemezdin. (**22. Gün** bu fikri birden çok komuta genişletiyor.)

### 6. Adım — düzeltilmiş liste

```sql
-- file: 06_hiring_wave.sql
-- Day 7 / step 6: hiring wave 1, with the list corrected
-- (9 = Production, 2 = Programming, 7 = Art; jobs: 7 = Producer, 1 = Programmer, 3 = Artist)
INSERT INTO employees (full_name, work_email, hired_on, department_id, job_id) VALUES
    ('Amara Okafor', 'amara@paperlantern.example',  '2026-12-01', 9, 7),
    ('Mateus Silva', 'mateus@paperlantern.example', '2026-12-01', 2, 1),
    ('Deniz Yilmaz', 'deniz@paperlantern.example',  '2026-12-01', 7, 3);

SELECT e.full_name, j.job_title, d.department_name, e.hired_on
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
JOIN jobs AS j ON j.job_id = e.job_id
ORDER BY e.employee_id;
```

- On bir kişi; her birinin gerçek bir departmanı ve gerçek bir unvanı var.

---

## 🗓️ 1. Hafta tek nefeste

Dürüst tiplere (2. Gün) sahip bir tablo (1. Gün); güvenle değiştirebiliyorsun (3. Gün), her satırın bir kimliği var (4. Gün), satırlar birbirini gösteriyor (5. Gün), her bilgi bir kez yazılıyor (6. Gün) ve saçmalıklar kapıdan çevriliyor (7. Gün). Küçük ama **güvenilir** bir veritabanı bu.

---

## 🔍 Bir şey eksik — bilerek

Bu tabloları her sorun çıktığında bir `ALTER TABLE` ile büyüttük. Haftaya stüdyoya oyun projeleri geliyor ve bu kez **önce çizeceğiz**: 8. Gün, ER modeli.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. <code>budget</code> sütununda <code>CHECK (budget >= 0)</code> var. NULL bütçe kaydedersen ne olur?</summary>

Kabul edilir. `NULL >= 0` yanlış değil, bilinmiyordur. Değer zorunluysa `NOT NULL` da ekle.
</details>

<details>
<summary>2. Tek bir <code>INSERT</code> üç çalışan ekliyor, ikincisi var olmayan bir departman söylüyor. Kaç kişi eklenir?</summary>

Hiçbiri. Bir komut ya tamamen başarılı olur ya hiç.
</details>

<details>
<summary>3. Bir sütunun <code>DEFAULT</code> değeri ne zaman kullanılır?</summary>

`INSERT` sütunu hiç belirtmediğinde. Kendin `NULL` yazarsan "NULL sakla" demiş olursun.
</details>

</div>

---

## 🧩 Stüdyo krizi meydan okuması (isteğe bağlı, kod yazmak isteyenler için)

1. dalga planlanandan büyük. Hiçbir kuralı bozmadan hallet:

1. 2. katta, bütçesi `40000` olan bir **Support** departmanı aç.
2. **QA Tester** unvanını ekle.
3. **Yuki Tanaka**'yı iş e-postasıyla Support'a QA Tester olarak al. İşe giriş tarihini yazma ve ne geldiğine bak.
4. Üç kurucuya kendi iş e-postalarını ver.
5. İkinci bir kişiye zaten alınmış bir e-posta vermeyi dene ve mesajı oku.

<details>
<summary>İpuçları</summary>

1. `INSERT INTO departments (department_name, floor, budget) VALUES ('Support', 2, 40000);`
2. `INSERT INTO jobs (job_title) VALUES ('QA Tester');`
3. Önce iki id'yi bul ya da bunu veritabanına yaptır:

   ```
   INSERT INTO employees (full_name, work_email, department_id, job_id)
   VALUES ('Yuki Tanaka', 'yuki@paperlantern.example',
           (SELECT department_id FROM departments WHERE department_name = 'Support'),
           (SELECT job_id FROM jobs WHERE job_title = 'QA Tester'));
   ```

4. Kişi başına bir `UPDATE`; örneğin `UPDATE employees SET work_email = 'emre@paperlantern.example' WHERE full_name = 'Emre Aksoy';`
5. Seni `UNIQUE` durdurur.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day07-constraints/01_anything_goes.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day07-constraints/01_anything_goes.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `06_…`'ye kadar tekrar et. (Önce 1'den 6'ya kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** kısıt · `NOT NULL` · `UNIQUE` · `CHECK` · `DEFAULT` · ya hep ya hiç

**Sıradaki:** 8. Gün — ER modeli: stüdyoyu kurmadan önce kâğıda çizmek.
