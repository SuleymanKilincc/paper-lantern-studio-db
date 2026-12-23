# 27. Gün — View, roller ve GRANT: maaşsız bir personel listesi

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** **view**'in verinin bir parçasını nasıl gösterdiğini, **rollerin** ve **`GRANT`**'in kimin ne yapabileceğine nasıl karar verdiğini ve kullanıcı girdisinin veritabanına neden **parametre** olarak gitmesi gerektiğini.

**Bugünkü kod:** altı adım ve bilerek yaşanan iki hata.

---

## 🔁 15., 16. ve 26. Günleri hatırla

- 15. Gün: `WHERE` satırları, sütun listesi sütunları seçer.
- 16. Gün: join, departman ve iş adını kişinin yanına getirir.
- 26. Gün: pano artık hızlı; herkes açmak istiyor.

---

## 📖 Hikâye

> **Marek:** Yeni pazarlama ekibine veritabanı parolasını verdim. Sadece personel listesi lazım onlara!
>
> **Ingrid:** İçinde benim maaşım olan personel listesi. Herkesinki de.
>
> **Priya:** Bir de iç sitedeki arama kutusu. Tuhaf bir şey yazdım, bütün şirket geldi.
>
> **Burak:** İki sorun, tek alışkanlık: her kişiye ve her programa yalnızca ihtiyacını ver.

---

## 🧠 Bir pencere ve onun anahtarı

![employees tablosu, maaşsız bir view ve iki rol](roles.tr.svg)

**View**, adı olan kayıtlı bir `SELECT`'tir. Satır saklamaz: her seferinde tablolara bakar; duvara açılmış ve odanın yalnızca bir kısmını gösteren bir pencere gibi.

**Rol**, bir kullanıcı ya da kullanıcı grubudur. Yeni bir rol neredeyse hiçbir şey yapamaz. **`GRANT`** bir tablo, view, hatta tek tek sütunlar üzerinde yetki verir (`SELECT`, `INSERT`, `UPDATE`, `DELETE` …); **`REVOKE`** geri alır.

---

## 🛠️ Adımlar

### 1. Adım — view

```sql
-- file: 01_view.sql
-- Day 27 / step 1: a view is a saved question: a staff list with no salary in it
CREATE VIEW staff_directory AS
SELECT e.employee_id, e.full_name, e.work_email, d.department_name, j.job_title
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
JOIN jobs AS j ON j.job_id = e.job_id;

SELECT * FROM staff_directory ORDER BY employee_id LIMIT 6;
```

- View'de maaş ve yönetici yok. Onu okuyan, orada olmayan şeyi isteyemez.

### 2. Adım — okuyucular için bir rol

```sql
-- file: 02_role.sql
-- Day 27 / step 2: a role that may read the list, and nothing else
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'staff_reader') THEN
        CREATE ROLE staff_reader NOLOGIN;
    END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO staff_reader;
GRANT SELECT ON staff_directory TO staff_reader;

-- become that role for a moment, then come back
SET ROLE staff_reader;
SELECT current_user AS who, count(*) AS people FROM staff_directory;
RESET ROLE;
```

- `NOLOGIN`, kimsenin doğrudan oturum açmadığı bir rol oluşturur: gerçek kullanıcıların aldığı bir yetki demetidir.
- `SET ROLE` veritabanını o rol olarak denemeni sağlar, `RESET ROLE` geri döndürür. `DO` bloğu rolü yalnızca yoksa oluşturur.

### 3. Adım — muhasebe daha fazlasını görür

```sql
-- file: 03_finance.sql
-- Day 27 / step 3: a role on top of a role, with a grant on three columns only
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'finance_reader') THEN
        CREATE ROLE finance_reader NOLOGIN;
    END IF;
END
$$;

GRANT staff_reader TO finance_reader;
GRANT SELECT (employee_id, full_name, salary) ON employees TO finance_reader;

SET ROLE finance_reader;
SELECT full_name, salary FROM employees WHERE employee_id BETWEEN 4 AND 8 ORDER BY employee_id;
RESET ROLE;
```

- `GRANT staff_reader TO finance_reader` muhasebeyi **üye** yapar: okuyucuların yetkilerini de alır.
- İkinci grant **sütunları** sayıyor. Muhasebe adları ve maaşları okuyabilir, tablonun geri kalanını değil.

### 4. Adım — kim ne yapabilir, sor

```sql
-- file: 04_who_can_do_what.sql
-- Day 27 / step 4: ask the database who can read what
SELECT r.role_name,
       has_table_privilege(r.role_name, 'staff_directory', 'SELECT')   AS directory,
       has_column_privilege(r.role_name, 'employees', 'salary', 'SELECT') AS salary,
       has_table_privilege(r.role_name, 'staff_directory', 'UPDATE')   AS can_change_list
FROM (VALUES ('staff_reader'), ('finance_reader')) AS r(role_name)
ORDER BY r.role_name;
```

- Yetkiler de veridir: ezberlemek yerine kontrol edebilirsin.

### 5. Adım — arama kutusu nasıl kırıldı

```sql
-- file: 05_injection.sql
-- Day 27 / step 5: a program that glues user input into SQL text
SELECT 'SELECT full_name FROM staff_directory WHERE full_name = ''' || typed || '''' AS the_program_sends
FROM (VALUES (1, 'Hana Kim'), (2, $$x' OR '1'='1$$)) AS box(n, typed)
ORDER BY n;

-- this is what the second text means to the database
SELECT count(*) AS names_returned
FROM staff_directory
WHERE full_name = 'x' OR '1' = '1';
```

- Program bir metin kuruyor: kendi SQL'i, ardından ziyaretçinin yazdığı şey, ardından kapanış tırnağı.
- İkinci "ad" tırnağı erken kapatıp `OR '1'='1'` ekliyor; bu her satır için doğru. Ziyaretçi sorgunun bir parçasını yazmış oldu. Buna **SQL injection** denir.

### 6. Adım — parametre

```sql
-- file: 06_parameters.sql
-- Day 27 / step 6: a parameter is sent apart from the SQL, so it stays a value
PREPARE find_staff(text) AS
SELECT full_name, department_name FROM staff_directory WHERE full_name = $1;

EXECUTE find_staff('Hana Kim');

EXECUTE find_staff($$x' OR '1'='1$$);

DEALLOCATE find_staff;
```

- `$1` bir **parametredir**: veritabanı önce komutu okur, değeri sonradan alır. O tuhaf metin artık kimsede olmayan tuhaf bir addır, hiçbir satır dönmez.
- Programda `PREPARE`'i kendin yazmazsın: her veritabanı kütüphanesinin değerleri ayrı gönderme yolu vardır. **Her zaman onu kullan.** Tırnakları elle silmek aynı şey değildir.

### ☁️ Bulut kutusu: sunucuya kim ulaşabilir?

Yetkiler, bağlanmış bir kullanıcının ne yapabileceğine karar verir. Ondan önce, kimin bağlanabileceğini üç soru belirler:

- **Ağ:** veritabanı bütün internete cevap vermemeli. Yalnızca uygulama sunucularına izin ver (güvenlik duvarı kuralları, özel ağlar).
- **Şifreleme:** bağlantıda **SSL/TLS** kullan; parolalar ve satırlar yolda okunamasın.
- **Sırlar:** parola kodun ya da deponun içine yazılmaz. Ortam değişkeninde veya bir sır kasasında tut ve her programa kendi rolünü ver.

Bulutta yönetilen veritabanları üçünü de ayar olarak sunar; bulutta olmak onları kendiliğinden güvenli yapmaz.

---

## 🚫 Bilerek hata veren iki komut

Okuyucu maaş istiyor:

```sql
SET ROLE staff_reader;
SELECT full_name, salary FROM employees;
```

- *permission denied for table employees*. View'e izin vardı, tabloya yoktu.

Okuyucu kopya çıkarmaya çalışıyor:

```sql
SET ROLE staff_reader;
CREATE TABLE my_copy AS SELECT * FROM staff_directory;
```

- *permission denied for schema public*. Okumak bir yetki, oluşturmak başka bir yetkidir.

İki blok da `SET ROLE` dahil bütünüyle geri alındı; yine kendinsin. Grant'in yapamadığını da unutma: okuyabilen biri okuduğunu yine de bir kâğıda yazabilir.

---

## 🔍 Bir şey eksik — bilerek

Ingrid bir maaşa bakıyor ve hatırladığı sayı değil. Kim, ne zaman değiştirdi? Yetkiler kimin **yapabileceğini** söylüyor; kimin **yaptığını** söyleyen hiçbir şey yok. Bu **28. Gün**: fonksiyonlar ve trigger'lar.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Bir view ne saklar?</summary>

View kaydedilmiş bir sorgudur. Her okunduğunda sorgu güncel satırlar üzerinde çalışır.
</details>

<details>
<summary>2. <code>staff_reader</code> view'i okuyabiliyor ama <code>employees</code>'i okuyamıyor. View'i okumak neden çalışıyor?</summary>

Varsayılan olarak view, tablolarını view sahibinin yetkisiyle okur; okuyanın yalnızca view üzerinde yetkiye ihtiyacı vardır.
</details>

<details>
<summary>3. Parametreli sorgu SQL injection'ı nasıl engeller?</summary>

Komut önce çözümlenir, değer sonradan yerine konur. Bir değer sorgunun biçimini değiştiremez.
</details>

<details>
<summary>4. En az yetki ilkesi ne ister?</summary>

Böylece bir hata ya da çalınan bir parola verinin yalnızca küçük bir kısmına ulaşabilir.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod sevenlere)

> **Hana:** Ofisteki ekran her departmanda kaç kişi olduğunu göstersin. Başka bir şey değil.

Önce bütün adımları çalıştır, sonra:

1. Her departmanın adını ve kişi sayısını veren `department_headcount` view'ini oluştur (kimsesi olmayan departmanlar da olsun).
2. Bu view'i okuyabilen `report_reader` rolünü (`NOLOGIN`) oluştur.
3. `report_reader`'ın `employees` tablosunun hiçbir sütununu okuyamadığından emin ol.

<details>
<summary>İpuçları</summary>

1. `departments`'tan `LEFT JOIN`, sonra `GROUP BY` (17. ve 18. Günler); `count(e.employee_id)`.
2. `CREATE ROLE …`, `GRANT USAGE ON SCHEMA public TO …`, `GRANT SELECT ON …`.
3. `employees` üzerinde hiçbir yetki verme: yeni bir rolün onda hakkı yoktur.
</details>

<div data-widget="checks">

*Web sitesinde **Çalışmamı kontrol et** bu görevlerden hangilerinin tamam olduğunu gösterir.*

</div>

---

<details>
<summary>💻 Kendi bilgisayarında çalıştır (isteğe bağlı)</summary>

Sitede gerçek bir PostgreSQL tarayıcının içinde çalışır, hiçbir şey kurman gerekmez.
Kendi sunucunu istiyorsan ve Docker'ı hiç kullanmadıysan [Ek A](../../appendix/a-docker/README.tr.md) ile başla. Dosyaları sırayla çalıştır:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day27-views-roles-and-grant/01_view.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day27-views-roles-and-grant/01_view.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

`06_…` dosyasına kadar diğerleri için tekrarla. (Önce 1-26. günleri çalıştır.)
</details>

---

**Sözlük:** view · rol · yetki · `GRANT` · `REVOKE` · en az yetki · SQL injection · parametreli sorgu

**Sıradaki:** 28. Gün — fonksiyonlar, procedure'ler ve trigger'lar: bu maaşı kim değiştirdi?
