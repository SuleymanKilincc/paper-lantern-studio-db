# 16. Gün — INNER JOIN: kim hangi oyunda çalışıyor?

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** aynı anda **birçok tabloda** duran veriyi okumayı. `JOIN`'i 5., 9. ve 10. Günlerde sihirli bir sözcük gibi kullandın. Bugün onun *gerçekte ne yaptığını*, sonucun neden bazen fazla (bazen eksik) satırlı çıktığını ve bir birleştirmeyi kafanda nasıl okuyacağını göreceksin.

**Bugünkü kod:** beş adım ve bilerek yaşanan iki hata.

---

## 🔁 5., 9. ve 13. Günleri hatırla

- 5. Gün: **yabancı anahtar**, başka bir tablodaki bir satırı gösteren bir sayıdır.
- 9. Gün: `assignments`, `employees` ile `games` arasında durur: "bu kişi bu oyunda çalışıyor" için bir satır.
- 13. Gün: her bilgi tek yerde dursun diye tabloları kestik. Bugün parçaları, **bir soru sorduğumuzda** yeniden birleştiriyoruz.

---

## 📖 Hikâye

Yayıncı bir jenerik sayfası istiyor, Hana da ofis duvarı için bir poster: *kim hangi oyunda, haftada kaç saat çalışıyor?*

> **Marek:** Kolay. İnsanlar bir tabloda, oyunlar başka bir tabloda. Yan yana koyuyorum: `SELECT * FROM employees, games;`
>
> **Priya:** 30 satır diyor. Biz 15 kişi ve 2 oyunuz.
>
> **Marek:** Yani herkes her oyunda mı çalışıyor?
>
> **Emre:** Hayır. SQL az önce *olası her çifti* üretti. 15 çarpı 2, 30. Bir birleştirme tam böyle başlar, sonra yalnızca gerçekten birbirine ait çiftleri tutar.
>
> **Hana:** Hangi çiftlerin birbirine ait olduğunu kim söylüyor?
>
> **Emre:** Numaralar. `assignments` onları zaten tutuyor.

---

## 🧠 Bir birleştirme nasıl okunur

![Employees, assignments ve games, eşleşen numaralarla bağlı](join-pairs.tr.svg)

Bir birleştirmeyi üç hamle olarak oku:

1. Tabloların satırlarını mümkün olan her şekilde **eşle**.
2. Yalnızca `ON` koşulunun **doğru** olduğu çiftleri **tut**.
3. Sonra `WHERE`, `ORDER BY` ve gerisi, 15. Günde olduğu gibi, geriye kalanla çalışır.

**INNER JOIN** yalnızca *tam* eşleşmeleri tutar. Eşi olmayan satır (resimde Lucas) sonuçta iz bırakmaz.

---

## 🛠️ Adımlar

### 1. Adım — her çift, sonra doğru çiftler

```sql
-- file: 01_every_pair.sql
-- Day 16 / step 1: a join starts from EVERY possible pair of rows, then keeps the ones that match

-- all combinations of people, games and assignment rows (15 x 2 x 9)
SELECT count(*) AS all_combinations
FROM employees CROSS JOIN games CROSS JOIN assignments;

-- keep only the combinations where the numbers agree
SELECT count(*) AS true_pairs
FROM employees AS e CROSS JOIN games AS g CROSS JOIN assignments AS a
WHERE a.employee_id = e.employee_id
  AND a.game_id     = g.game_id;
```

- `CROSS JOIN` "her çift" demek: 15 × 2 × 9 = **270** satır, neredeyse hepsi anlamsız.
- İki koşul eklemek yalnızca numaraların uyuştuğu çiftleri tutar. **9** satır: `assignments`'ın dokuz satırı.
- *Bir birleştirme tam olarak budur.* Gerisi bunun daha güzel yazılışıdır.

### 2. Adım — `INNER JOIN … ON`

```sql
-- file: 02_inner_join.sql
-- Day 16 / step 2: INNER JOIN says the same thing, and says it where it belongs
SELECT e.full_name, g.title, a.hours_per_week
FROM employees AS e
INNER JOIN assignments AS a ON a.employee_id = e.employee_id
INNER JOIN games       AS g ON g.game_id     = a.game_id
ORDER BY g.title, a.hours_per_week DESC, e.full_name;

-- when both columns have the same name, USING (...) is a short way to write ON
SELECT g.title, a.employee_id, a.hours_per_week
FROM assignments AS a
JOIN games AS g USING (game_id)
ORDER BY g.title, a.employee_id;
```

- Aynı dokuz çift, okunduğu gibi yazılmış: "employees, kişinin numarası **üzerinden** assignments ile, oyunun numarası **üzerinden** games ile birleştirildi". `INNER` isteğe bağlı; yalnızca `JOIN` da aynı anlama gelir.
- Her tabloya kısa bir **takma ad** ver (`e`, `a`, `g`) ve her sütunun önüne yaz (`e.full_name`).
- İki tabloda aynı adlı bir sütun varsa `USING (game_id)`, `ON`'un kısa yazılışıdır. (Bir de sütunları senin yerine tahmin eden `NATURAL JOIN` var. Kaçın: gelecek yıl eklenecek yeni bir sütun sorgunun anlamını sessizce değiştirebilir.)

### 3. Adım — daha çok tablo, sonra `WHERE`

```sql
-- file: 03_join_and_filter.sql
-- Day 16 / step 3: four tables, then WHERE and ORDER BY as on Day 15 (everyone on at least 30 hours a week)
SELECT e.full_name, d.department_name, g.title, a.hours_per_week
FROM employees   AS e
JOIN assignments AS a ON a.employee_id   = e.employee_id
JOIN games       AS g ON g.game_id       = a.game_id
JOIN departments AS d ON d.department_id = e.department_id
WHERE a.hours_per_week >= 30
ORDER BY a.hours_per_week DESC, e.full_name;
```

- Dördüncü bir tablo yalnızca bir satır daha: `employees.department_id` üzerinden `departments`.
- 15. Günün `WHERE` ve `ORDER BY`'ı birleşmiş satırlar üzerinde çalışır. Üç kişi haftada en az 30 saat çalışıyor.
- İç birleştirmede birleştirme sırası sonucu değiştirmez; en kolay okunan sırada yaz.

> **Hana:** Poster artık tek bir sorgu.
>
> **Priya:** Ama posterde 7 farklı isim var. Biz 15 kişiyiz. Diğer sekiz kişi nerede?

### 4. Adım — kim eksik?

```sql
-- file: 04_who_is_missing.sql
-- Day 16 / step 4: a row without a partner does not appear in an INNER JOIN
SELECT count(*) AS people FROM employees;

SELECT count(DISTINCT e.employee_id) AS people_with_a_game
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id;
```

- 15 kişi var ama birleştirmede yalnızca **7** görünüyor. Diğer sekiz kişi *henüz* hiçbir oyunda çalışmıyor; `assignments`'ta satırları yok, bu yüzden iç birleştirme onları hiç görmüyor.
- INNER JOIN **"kimin eşi yok?" sorusunu cevaplayamaz**: o satırlar tam olarak onun attığı satırlar. Bu soru 17. Günün *dış* birleştirmelerini ister.

### 5. Adım — çiftler çoğalır

```sql
-- file: 05_pairs_multiply.sql
-- Day 16 / step 5: one row per matching PAIR (joining on a shared game multiplies the rows)
SELECT count(*) AS people_on_moonlit_harbor FROM assignments WHERE game_id = 1;

SELECT count(*) AS bugs_in_moonlit_harbor FROM bugs WHERE game_id = 1;

SELECT count(*) AS pairs
FROM assignments AS a
JOIN bugs AS b ON b.game_id = a.game_id
WHERE a.game_id = 1;
```

- Moonlit Harbor'da 5 kişi çalışıyor ve ona ait 4 hata var. `assignments` ile `bugs`'ı doğrudan `game_id` üzerinden birleştirmek **5 × 4 = 20** satır üretir: her kişi her hatayla eşleşir.
- Kural: **bir birleştirme, eşleşen her çift için bir satır döndürür.** Bir satır karşı taraftaki 3 satırla eşleşirse 3 kez görünür. Bu SQL'in hatası değil; her birleştirmeden sonra satır sayısını neden kontrol etmen gerektiğinin sebebi. 18. Günde bunun bir toplamı sessizce nasıl ikiye katladığını göreceğiz.

---

## 🚫 Başarısız olan iki birleştirme *(bilerek)*

İki tabloda da bulunan bir sütun adı:

```sql
SELECT employee_id, full_name
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id;
```

- Hangi `employee_id`: `e`'deki mi, `a`'daki mi? PostgreSQL tahmin etmeyi reddediyor: *column reference is ambiguous*. `e.employee_id` yaz.

Farklı türde değerleri karşılaştıran bir birleştirme koşulu:

```sql
SELECT e.full_name
FROM employees AS e
JOIN assignments AS a ON e.full_name = a.employee_id;
```

- Bir ad (metin) hiçbir zaman bir sayıya eşit olamaz. **Aynı şeyi ifade eden** sütunlar üzerinden birleştir: birincil anahtar ve onu gösteren yabancı anahtar.

---

## 🔍 Bir şey eksik — bilerek

Bir oyundaki insanları listeleyebiliyoruz ve sekiz kişinin *eksik* olduğunu görebiliyoruz. Ama stüdyo **tüm** insanları, varsa oyunlarıyla, yoksa "henüz yok" diyerek listelemek istiyor. "**Benim** yöneticim kim?" sorusu ise bir tablonun *kendisiyle* birleştirilmesini ister. **17. Gün**: LEFT, RIGHT ve FULL birleştirmeler ve self join.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. <code>employees</code> 15, <code>assignments</code> 9 satırlı. İkisinin <code>employee_id</code> üzerinden INNER JOIN'i kaç satır döndürür?</summary>

9: `assignments`'ın her satırı için bir satır, çünkü her birinin tam bir kişisi var. Ataması olmayan çalışanlar görünmez.
</details>

<details>
<summary>2. Birleştirme koşulunu unutuyorsun (ya da <code>CROSS JOIN</code> yazıyorsun) ve sonuç gereğinden çok satırlı. Ne oldu?</summary>

SQL olası her satır çiftini döndürdü (Kartezyen çarpım): ilk tablodaki satırlar çarpı ikinci tablodaki satırlar.
</details>

<details>
<summary>3. INNER JOIN neden kimin hiçbir oyunda çalışmadığını söyleyemez?</summary>

Eşi olmayan satırlar tam olarak iç birleştirmenin dışarıda bıraktığı satırlar. Dış birleştirme gerekir (17. Gün).
</details>

<details>
<summary>4. 5 kişi ve 4 hata aynı oyuna ait. <code>game_id</code> üzerinden birleştirmek 20 satır veriyor. Neden?</summary>

Bir birleştirme eşleşen her çift için bir satır döndürür. 5 kişinin her biri 4 hatanın her biriyle eşleşir; 5 × 4 = 20.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Hana:** *Paper Kites* ekibini tek bir sayfada, departmanları ve saatleriyle istiyorum. Kendi başına bir tablo olsun, yazdırabileyim.

Önce bütün adımları çalıştır, sonra:

1. `person`, `department` ve `hours` sütunlarıyla bir `kites_team` tablosu oluştur.
2. İçini **Paper Kites**'ta çalışan herkesle doldur: adı, departmanının adı ve haftalık saati.
3. Sütunları `AS` ile yeniden adlandır.

<details>
<summary>İpuçları</summary>

1. `CREATE TABLE kites_team AS SELECT … FROM …` yine bir sorgunun sonucunu yeni bir tabloya kopyalar.
2. 3. Adımdaki gibi dört tablo lazım: `employees`, `assignments`, `games` ve `departments`. `WHERE g.title = 'Paper Kites'` ile süz.
3. Örneğin `e.full_name AS person`.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day16-inner-join/01_every_pair.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day16-inner-join/01_every_pair.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `05_…`'e kadar tekrar et. (Önce 1'den 15'e kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** birleştirme (join) · `INNER JOIN` · `ON` · `USING` · takma ad (alias) · `CROSS JOIN` · Kartezyen çarpım · belirsiz sütun

**Sıradaki:** 17. Gün — dış birleştirmeler ve self join: oyunu olmayan insanlar ve "yöneticim kim?"
