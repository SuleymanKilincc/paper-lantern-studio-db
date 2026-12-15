# 11. Gün — Fonksiyonel bağımlılıklar

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** "X'i biliyorsam Y'yi de bilirim" cümlesini kesin biçimde söylemek, bunu bir sayımla sınamak ve bir anahtarın neden en güçlü bağımlılık olduğu.

**Bugünkü kod:** dört adım ve bilerek yaşanan bir hata.

---

## 🔁 6. ve 10. Günleri hatırla

- 6. Gün: aynı bilgiyi birçok satıra yazmak sorun çıkarır. Buna **anomali** dedik ve bilgiye kendi tablosunu vererek çözdük.
- 10. Gün: sabit bir tarif, çizimi tablolara dönüştürür.
- İki seferde de hangi bilginin nereye ait olduğunu *hissettik*. Bugün bunu **kanıtlamayı** öğreniyoruz.

---

## 📖 Hikâye

> **Ingrid:** Tek bir tabloya ihtiyacım var: her kişi, departmanı, katı, oyunu ve haftalık saati. Ofis kirası kata göre bölünüyor.
>
> **Marek:** Tek büyük tablo geliyor. Her şey tek yerde, birleştirecek bir şey yok.
>
> **Priya:** Emre gelecek ay Programlama'dan Oyun Tasarımı'na geçiyor. Kaç satırı değiştirmem gerekecek?
>
> **Marek:** Emre'li bütün satırları.
>
> **Priya:** Biri gözümden kaçarsa?
>
> **Emre:** O zaman tablo Emre'nin iki departmanda çalıştığını söyler. Bunu daha önce gördük. Ama "bir şey yanlış gibi" bir argüman değil. Sınayabileceğimiz bir cümle istiyorum.
>
> **Hana:** Ben çizeyim. Kişiyi biliyorsam departmanı da biliyorum. Yani birinden diğerine bir ok.
>
> **Emre:** O okun bir adı var: **fonksiyonel bağımlılık**.

---

## 🧠 Fikir

**X → Y** ("X, Y'yi belirler" diye oku) şu demek: **iki satırın X'i aynıysa, Y'leri de aynı olmak zorunda.**

- **Departmanı** biliyorsam **katı** da bilirim: `department_name → floor`.
- **Katı** biliyorsam departmanı bilmem. İki departman aynı katta olabilir. Ok yalnızca tek yöne gider.
- X **belirleyici**dir; Y, X'e **bağlıdır**. X de Y de birden çok sütun olabilir.

| Bağımlılık | Geçerli mi? | Neden |
|------------|:-----------:|-------|
| `employee_id → department_name` | ✅ | bir kişi tek bir departmanda çalışır |
| `department_name → floor` | ✅ | bir departman tek bir katta oturur |
| `floor → department_name` | ❌ | 1. katta Programlama *ve* Oyun Tasarımı var |
| `game_title → hours_per_week` | ❌ | bir oyundaki herkesin kendi saati var |

---

## 🛠️ Kuralım

### 1. Adım — Marek'in tek büyük tablosu

```sql
-- file: 01_create_timesheet.sql
-- Day 11 / step 1: Marek's "one big sheet", built from what the studio already knows
CREATE TABLE timesheet AS
SELECT e.employee_id,
       e.full_name       AS employee_name,
       d.department_name,
       d.floor,
       g.title           AS game_title,
       a.hours_per_week
FROM assignments AS a
JOIN employees   AS e ON e.employee_id   = a.employee_id
JOIN departments AS d ON d.department_id = e.department_id
JOIN games       AS g ON g.game_id       = a.game_id;

SELECT * FROM timesheet ORDER BY game_title, employee_id;
```

- `CREATE TABLE … AS SELECT` bir sorgudan yeni bir tablo kurar. İçindeki her şey zaten veritabanındaydı; tablo yalnızca onları tekrar ediyor.
- Sonuca bak: Emre'nin departmanı göründüğü her satırda yazılı, kat da departmanın her satırında yazılı.

### 2. Adım — bir bağımlılığı iki sayımla sına

```sql
-- file: 02_test_the_dependencies.sql
-- Day 11 / step 2: does X determine Y? Count the X values, then the distinct (X, Y) pairs.
-- Equal numbers: every X appears with exactly one Y.

-- Two dependencies we expect to hold:
SELECT count(DISTINCT employee_id)                          AS people,
       count(DISTINCT (employee_id, department_name))       AS person_department_pairs,
       count(DISTINCT department_name)                      AS departments,
       count(DISTINCT (department_name, floor))             AS department_floor_pairs
FROM timesheet;

-- Two that do not (more pairs than values):
SELECT count(DISTINCT floor)                                AS floors,
       count(DISTINCT (floor, department_name))             AS floor_department_pairs,
       count(DISTINCT game_title)                           AS games,
       count(DISTINCT (game_title, hours_per_week))         AS game_hours_pairs
FROM timesheet;
```

- **Hile:** farklı X değerlerini say, sonra farklı (X, Y) çiftlerini. Her X yalnızca tek bir Y ile görünüyorsa iki sayı eşit çıkar.
- İlk sonuç: 7 kişi ve 7 kişi-departman çifti, 4 departman ve 4 departman-kat çifti. İki bağımlılık da *bu veride* geçerli.
- İkinci sonuç: 2 kat ama 4 kat-departman çifti, 2 oyun ama 7 oyun-saat çifti. İkisi de çürüyor. Bir bağımlılığı öldürmek için tek bir karşı örnek yeter.

---

## ⚠️ Veri çürütebilir, kanıtlayamaz

> **Priya:** `employee_name → employee_id` bu dokuz satırda da geçerli. Peki bu bir bağımlılık mı?
>
> **Emre:** İkinci bir Hana Kim işe alırsak ne olur?
>
> **Priya:** Ha. Geçerli olmaktan çıkar. Dokuz satır bunu bilmiyordu.

Sayım yalnızca "**şimdiye kadar** karşı örnek yok" diyebilir. Bir bağımlılığın her zaman geçerli *olmak zorunda* olup olmadığı gerçek dünyayla ilgili bir bilgidir, stüdyonun bir kuralıdır: bir kişinin tek departmanı vardır, bir departmanın tek katı vardır, adlar benzersiz değildir. Bu yüzden insanları adla değil `employee_id` ile tanımlıyoruz.

---

## 🔗 Okları takip etmek

![Tablodaki sütunlar ve aralarındaki bağımlılıkları gösteren oklar](fd-arrows.tr.svg)

Oklar zincirlenir. `employee_id`'den `department_name`'e, oradan `floor`'a ulaşırsın. Bazı sütunlardan ulaşabildiğin her şeyin kümesine onların **kapanışı** (closure) denir. Yeni hiçbir şey çıkmayana kadar okları takip ederek hesaplanır.

<div data-widget="fd-closure">

| Başlangıç | 1. tur | 2. tur | Ulaştığı |
|-----------|--------|--------|----------|
| `employee_id` | `employee_name`, `department_name` | `floor` | 6 sütundan 4'ü: anahtar değil |
| `department_name` | `floor` | | 6 sütundan 2'si: anahtar değil |
| `employee_id` + `game_title` | `employee_name`, `department_name`, `hours_per_week` | `floor` | 6 sütunun hepsi: bir anahtar |

</div>

---

## 🔑 Anahtar, en güçlü bağımlılıktır

**Anahtar**, kapanışı **her** sütun olan bir sütun kümesidir: onu bilince bütün satırı bilirsin. **Aday anahtar** (candidate key) bunun en küçüğüdür: herhangi bir sütunu çıkarırsan çalışmaz. (Bir anahtarı içeren daha büyük kümeye **süper anahtar** denir.)

### 3. Adım — anahtarı bul

```sql
-- file: 03_find_the_key.sql
-- Day 11 / step 3: a key is a set of columns that determines every other column
SELECT count(*)                                              AS rows_in_the_sheet,
       count(DISTINCT employee_id)                           AS by_person_alone,
       count(DISTINCT game_title)                            AS by_game_alone,
       count(DISTINCT (employee_id, game_title))             AS by_person_and_game
FROM timesheet;

ALTER TABLE timesheet ADD PRIMARY KEY (employee_id, game_title);
```

- Tek başına `employee_id` 9 satır için 7 değer verir, yani anahtar değil. Tek başına `game_title` 2 verir. İkisi birlikte 9 satır için 9 değer verir: bir oyundaki bir kişi tam olarak bir satırdır.
- `ADD PRIMARY KEY` bunu veritabanına zorunlu kıldırır. Bizim için koruyabildiği tek bağımlılık bu.

### 4. Adım — tablonun kabul ettiği yalan

```sql
-- file: 04_a_lie_the_sheet_accepts.sql
-- Day 11 / step 4: the sheet knows its key, but not its other dependencies (we undo everything at the end)
BEGIN;

-- Priya works in QA. Someone types her again for another game, wrongly, as an artist.
INSERT INTO timesheet VALUES (7, 'Priya Raman', 'Art', 2, 'Paper Kites', 5);

SELECT count(DISTINCT employee_id)                    AS people,
       count(DISTINCT (employee_id, department_name)) AS person_department_pairs
FROM timesheet;

ROLLBACK;
```

- Birincil anahtar memnun: (7, Paper Kites) yeni bir çift. Ama artık Priya iki departmanda ve sayımlar uyuşmuyor: 7 kişi, 8 kişi-departman çifti.
- `employee_id → department_name` bağımlılığı kimsenin anahtarı değil, yani **onu hiçbir şey korumuyor**. Bu, 6. Günün güncelleme anomalisi, şimdi bir adıyla.

## 🚫 Veritabanının reddettiği *(bilerek hata verir)*

Bir bağımlılığı korumasını, sol tarafını anahtar yaparak isteyebiliriz. Oyun ve saat çiftlerini al ve oyunu anahtar yapmayı dene:

```sql
BEGIN;
CREATE TABLE game_hours AS SELECT DISTINCT game_title, hours_per_week FROM timesheet;
ALTER TABLE game_hours ADD PRIMARY KEY (game_title);
ROLLBACK;
```

- Reddediyor: `game_title` birden fazla kez geçiyor. Veritabanı, `game_title → hours_per_week` bağımlılığının geçerli olmadığını kendi başına keşfetti.
- Birincil anahtar, veritabanının senin için kontrol ettiği bir fonksiyonel bağımlılıktır.

---

## 🔍 Bir şey eksik — bilerek

Tabloda üç bağımlılık var ama yalnızca biri anahtardan başlıyor. Diğer ikisi, `employee_id → ad, departman` ve `department_name → floor`, tablonun yalan söyleyebilmesinin sebebi. Çözüm, her bağımlılığa sol tarafının **anahtar** olduğu bir tablo vermek.

Ama önce **12. Gün**: hiçbir şeyi bölmeden önce, bir hücrede birden çok değer olan dağınık bir test oyuncusu tablosu geliyor.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Verideki iki satırın departmanı aynı ama katı farklı. <code>department_name → floor</code> hakkında ne biliyorsun?</summary>

Geçerli değil: tek bir karşı örnek yeter. Bir bağımlılık "her zaman" der.
</details>

<details>
<summary>2. 9 satırda <code>employee_name → employee_id</code> geçerli. Bu gerçek bir bağımlılık mı?</summary>

Şart değil. Veri bir bağımlılığı yalnızca çürütebilir; ikinci bir kişinin adı aynı olabilir. Bu yüzden insanlar `employee_id` ile anahtarlanır.
</details>

<details>
<summary>3. Tabloda <code>employee_id → department_name</code> ve <code>department_name → floor</code> var. Ek bir kural olmadan başka ne çıkar?</summary>

`employee_id → floor`. Okları takip et: kişi, departman, kat. Bu zincirleme kapanıştır.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Hana:** Bir bağımlılık gerçekse veritabanı onu koruyabilmeli. Okları tablodan ayırabilir miyiz?

Önce bütün adımları çalıştır, sonra:

1. `timesheet` içindeki farklı `department_name` ve `floor` çiftlerinden `floor_of_department` tablosunu oluştur ve birincil anahtarını `department_name` yap.
2. Farklı `employee_id` ve `department_name` çiftlerinden `department_of_employee` tablosunu oluştur ve birincil anahtarını `employee_id` yap.
3. Bir birincil anahtar reddedilirse, bir bağımlılık geçerli değildi. Hangisi olurdu?

<details>
<summary>İpuçları</summary>

1. ```
   CREATE TABLE floor_of_department AS
   SELECT DISTINCT department_name, floor FROM timesheet;
   ALTER TABLE floor_of_department ADD PRIMARY KEY (department_name);
   ```
2. Aynı biçim: `SELECT DISTINCT employee_id, department_name FROM timesheet`, sonra `ADD PRIMARY KEY (employee_id)`.
3. `department_name` iki farklı katla görünseydi ilk `ADD PRIMARY KEY` "could not create unique index" hatasıyla başarısız olurdu.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day11-functional-dependencies/01_create_timesheet.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day11-functional-dependencies/01_create_timesheet.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `04_…`'e kadar tekrar et. (Önce 1'den 10'a kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** fonksiyonel bağımlılık · belirleyici · kapanış · anahtar · aday anahtar · süper anahtar · karşı örnek

**Sıradaki:** 12. Gün — birinci normal form: hücre başına tek değer.
