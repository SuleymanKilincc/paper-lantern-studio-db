# 2. Gün — Veri tipleri ve NULL

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** gündelik veri tipleri, para neden asla "float" olarak saklanmaz ve **NULL** gerçekte ne demek: *bilinmiyor*, sıfır ya da boş demek değildir.

**Bugünkü kod:** dünkü `departments` tablosunun üzerine kurulan kısa SQL adımları.

---

## 🔁 1. Günü hatırla

- Tablo satırlar ve sütunlardır; **her sütun tek bir tür değer tutar** ve bu, veri gelmeden önce şemada kararlaştırılır.
- `ALTER TABLE … ADD COLUMN` tablonun **şeklini** değiştirir; yeni sütun, var olan satırlarda **NULL** olarak başlar.

Bugün ikisine de yakından bakıyoruz: "tek bir tür değer" ne demek (**veri tipi**) ve o gizemli NULL nedir.

---

## 📖 Hikâye

Stüdyonun ilk muhasebecisi var: yeni katılan **Ingrid**, bütçe tablosunu ilk kez açıyor.

> **Ingrid:** Bugünden itibaren defterleri ben tutuyorum. Tablonu denedim: 0,1 + 0,2 sonucu 0.30000000000000004 çıkıyor. 0,3 değil.
>
> **Emre:** Tablolar ve çoğu program ondalık sayıları yalnızca *yaklaşık* doğru saklar. Oyunlar için sorun değil. Para için öyle değil.
>
> **Marek:** Neyse. Audio'nun bütçesi henüz belli değil, hücre boş kalmasın diye 0 yazarım.
>
> **Ingrid:** Sıfır bir sayıdır. "Audio hiçbir şey almıyor" demek. Bilinmiyor ile hiçbir şey aynı değil.
>
> **Emre:** Veritabanında tam bunun için bir değer var. İkisini de düzgünce yapalım.

---

## 🧱 Gündelik veri tipleri

Her sütunun bir **veri tipi** vardır: tutabileceği değerin türü. PostgreSQL geri kalan her şeyi, verini bozmadan önce reddeder.

| Tip | Ne tutar | Örnek | Ne için kullan |
|-----|----------|-------|----------------|
| `INTEGER` | tam sayılar | `42` | sayılar, katlar, id'ler |
| `NUMERIC(p, s)` | **tam** ondalıklar | `1234.50` | para, kuruşu kuruşuna tutması gereken her şey |
| `DOUBLE PRECISION` | yaklaşık ondalıklar ("float") | `0.30000000000000004` | ölçümler; **asla para değil** |
| `VARCHAR(n)` | en çok *n* karakterlik metin | `'Art'` | makul bir sınırı olan adlar |
| `TEXT` | her uzunlukta metin | `'Any length…'` | serbest metin |
| `DATE` | bir takvim günü | `'2026-01-15'` | açılış günleri, doğum günleri |
| `TIMESTAMP` | bir gün ve bir saat | `'2026-01-15 09:30:00'` | bir şeyin ne zaman olduğu |
| `BOOLEAN` | doğru ya da yanlış | `TRUE` | evet/hayır bilgileri |

Tipi, yazması en kolay olana göre değil, değerin **ne anlama geldiğine** göre seç.

---

## 🛠️ Kuralım

Adımları sırayla çalıştır. Web sitesinde her bloğun altındaki **Çalıştır**'a bas (ya da en üstteki **Tüm adımları çalıştır**'a) ve **Veritabanı paneline** bak: her sütunun tipini gösterir.

### 1. Adım — float tuzağı

```sql
-- file: 01_float_trap.sql
-- Day 2 / step 1: why money is never stored as a "float"
SELECT 0.1::double precision + 0.2::double precision                         AS float_sum,
       0.1::numeric + 0.2::numeric                                           AS numeric_sum,
       0.1::double precision + 0.2::double precision = 0.3::double precision AS float_is_exact,
       0.1::numeric + 0.2::numeric = 0.3::numeric                            AS numeric_is_exact;
```

- `::double precision` ve `::numeric`, PostgreSQL'e sayıyı hangi tip olarak ele alacağını söyler.
- Bilgisayar bir `double precision` sayıyı **ikilik tabanda** tutar. ⅓ ondalık rakamlarla tam yazılamadığı gibi, `0.1` de ikilik tabanda tam yazılamaz: küçük hata toplamda görünür ve `0.3`'e *eşit değildir*.
- `NUMERIC` ondalık rakamların kendisini saklar; bu yüzden `0.1 + 0.2` tam olarak `0.3` eder. Biraz daha yavaştır; her kuruşu doğru tutmanın bedeli budur.

### 2. Adım — tiplere bir tur

```sql
-- file: 02_type_tour.sql
-- Day 2 / step 2: one column for each everyday type (a scratch table we will throw away)
CREATE TABLE type_tour (
    a_whole_number   INTEGER,
    a_short_text     VARCHAR(20),
    any_length_text  TEXT,
    an_exact_number  NUMERIC(10,2),
    a_date           DATE,
    a_moment         TIMESTAMP,
    yes_or_no        BOOLEAN
);

INSERT INTO type_tour VALUES
    (42, 'Art', 'Any length, no limit', 1234.50, '2026-01-15', '2026-01-15 09:30:00', TRUE);

SELECT * FROM type_tour;
```

- Her gündelik tipten bir sütun, bir satır değer ve sonra bakıyoruz.
- Veritabanı panelinde her sütun adının yanındaki tipi oku: `integer`, `varchar(20)`, `text`, `numeric(10,2)`, `date`, `timestamp`, `boolean`.
- `NUMERIC(10,2)` *toplam 10 rakam, bunların 2'si virgülden sonra* demektir. `1234.50`'nin sondaki sıfırını korumasının sebebi bu.

### 3. Adım — at gitsin

```sql
-- file: 03_drop_type_tour.sql
-- Day 2 / step 3: throw the scratch table away
DROP TABLE type_tour;
```

- `DROP TABLE` bir tabloyu **ve bütün satırlarını** siler. Panele bak: tablo kırmızıyla kayboluyor.
- Burada geri alma yok. (22. Gün, veritabanlarının sahip olduğu güvenlik ağını gösteriyor.)

### 4. Adım — ilk bütçeler

```sql
-- file: 04_add_budget.sql
-- Day 2 / step 4: the first budgets (Audio's is not decided yet)
ALTER TABLE departments ADD COLUMN budget NUMERIC(12,2);

UPDATE departments SET budget = 250000.00 WHERE department_name = 'Programming';
UPDATE departments SET budget = 120000.50 WHERE department_name = 'Game Design';
UPDATE departments SET budget = 180000.00 WHERE department_name = 'Art';

SELECT * FROM departments;
```

- `NUMERIC(12,2)`: en çok 12 rakam, 2'si kuruş; yani 9.999.999.999,99'a kadar bütçeler.
- Üç departman bütçe alıyor. **Audio almıyor**, çünkü henüz kimse karar vermedi. `budget` değeri **`NULL`** kalıyor.
- Audio'nun sonucun en üstüne çıktığını fark et. Bir tablonun **kendiliğinden bir sırası yoktur**: PostgreSQL satırları işine gelen sırayla döndürür. Sırayı bilerek istemeyi 15. Gün gösteriyor.

---

## 🧠 NULL sıfır değildir, boş da değildir

| Değer | Ne söylüyor | Stüdyodan örnek |
|-------|-------------|-----------------|
| `0` | **bilinen** bir miktar: hiç | "Audio'nun bütçesi 0, hiçbir şey almıyor" |
| `''` (boş metin) | **bilinen**, tesadüfen boş olan bir metin | "takma ad sorduk: yokmuş" |
| `NULL` | **bilinmiyor** (ya da uygulanamaz, ya da henüz bilinmiyor) | "Audio'nun bütçesine henüz karar verilmedi" |

İki çekmece düşün. **Boş çekmece** 0'dır: baktın, içinde bir şey yok. **Kimsenin açmadığı çekmece** NULL'dır: hakkında hiçbir şey söyleyemezsin.

### 5. Adım — NULL aritmetiği nasıl etkiler

```sql
-- file: 05_null_is_not_zero.sql
-- Day 2 / step 5: what NULL does to arithmetic
SELECT department_name,
       budget,
       budget + 1000   AS plus_a_thousand,
       budget IS NULL  AS budget_unknown
FROM departments;
```

- Audio için `budget + 1000` sonucu `NULL`: *bilinmeyen artı bin hâlâ bilinmeyen*. NULL, dokunduğu her hesaba yayılır.
- `budget IS NULL`, bir değerin bilinmediğini **sormanın** yolu. `true` ya da `false` cevap verir, asla "bilinmiyor" demez.

### 6. Adım — NULL'ı sormak

```sql
-- file: 06_asking_about_null.sql
-- Day 2 / step 6: asking about NULL, the wrong way and the right way
SELECT department_name FROM departments WHERE budget = NULL;
SELECT department_name FROM departments WHERE budget IS NULL;
```

- **İlk** sorgu **hiç satır döndürmüyor**, oysa Audio'nun bütçesi NULL.
- Neden? `budget = NULL` "bilinmeyen bir değer bilinmeyene eşit mi?" diye sorar; dürüst cevap "bilinmiyor". `WHERE` yalnızca koşulun **doğru** olduğu satırları tutar, yani hiçbiri geçmez.
- **İkinci** sorgu `IS NULL` kullanır ve Audio'yu bulur. **`IS NULL` kullan, asla `= NULL` değil.** (15. Günde daha fazla NULL tuzağı var.)

### 7. Adım — kesinlik ve ölçek

```sql
-- file: 07_precision_and_scale.sql
-- Day 2 / step 7: precision and scale
SELECT 1234.567::numeric(12,2) AS rounded_to_cents,
       12.5::numeric(12,2)     AS padded_with_zeros;
```

- `NUMERIC(12,2)` saklarken iki ondalığa **yuvarlar**: `1234.567` → `1234.57`, `12.5` ise `12.50` olarak tutulur.

---

## 🔍 Bir şey eksik — bilerek

Değerleri `UPDATE … WHERE …` ile, dikkatle yazarak, tek tek departman için değiştirdik. Biri `WHERE`'i unutursa ne olur? **3. Gün** her şeyi bilerek bozuyor (güvenli bir kopyada) ve gerçekten bozmamayı gösteriyor.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Bir departmanın bütçesi için hangi tip doğru?</summary>

`NUMERIC(12,2)`. Tam olduğu için kuruşlar hep tutar. `DOUBLE PRECISION` yaklaşıktır, `VARCHAR` toplanamaz, `INTEGER` ise kuruşları kaybeder.
</details>

<details>
<summary>2. <code>SELECT department_name FROM departments WHERE budget = NULL</code> ne döndürür?</summary>

Hiç satır. NULL ile karşılaştırma "bilinmiyor" verir ve `WHERE` yalnızca koşulun doğru olduğu satırları tutar. `IS NULL` kullan.
</details>

<details>
<summary>3. <code>100000 + NULL</code> kaç eder?</summary>

`NULL`. Bilinmeyen bir miktar artı herhangi bir şey hâlâ bilinmiyor.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

1. Audio'nun bütçesine nihayet karar verildi: **95000.75**. Güncelle, sonra tabloya bak.
2. Her departmanın yöneticisi için `head_name VARCHAR(50)` sütunu ekle ve boş bırak. Satırlar hangi değeri gösteriyor ve burada neden doğru seçim bu?
3. Önce tahmin et, sonra çalıştır: `SELECT 100000 + NULL;` ve `SELECT NULL = NULL;`. Ne alıyorsun? Tek cümleyle açıkla.
4. `UPDATE departments SET budget = 'a lot' WHERE department_name = 'Art';` komutunu dene. Hatayı oku. Seni şemanın hangi parçası korudu?

<details>
<summary>İpuçları</summary>

1. `UPDATE departments SET budget = 95000.75 WHERE department_name = 'Audio';`
2. `ALTER TABLE departments ADD COLUMN head_name VARCHAR(50);` — her satır `NULL` gösterir: henüz kimse yönetici atanmadı, yani durum *bilinmiyor*, boş bir ad değil.
3. İkisi de `NULL` verir. `NULL = NULL` bile bilinmiyor: iki bilinmeyenin eşit olduğu bilinmez.
4. `NUMERIC` tipi metni reddeder. Şema zaten bir kuraldır.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day02-types-and-null/01_float_trap.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day02-types-and-null/01_float_trap.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `07_…`'ye kadar tekrar et. (Önce 1. Günün dosyalarını çalıştır: bugün onun tablosunun üzerine kuruluyor.)
</details>

---

**Sözlük:** veri tipi · `INTEGER` · `NUMERIC(p, s)` · kayan nokta (float) · `VARCHAR` · `TEXT` · `DATE` · `TIMESTAMP` · `BOOLEAN` · `NULL` · `IS NULL` · `DROP TABLE`

**Sıradaki:** 3. Gün — veriyi değiştirmek: `INSERT`, `UPDATE`, `DELETE` ve Marek'in `WHERE`'i unuttuğu sabah.
