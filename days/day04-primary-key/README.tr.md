# 4. Gün — Birincil anahtar ve IDENTITY

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** her satırın neden kendine ait bir kimliğe ihtiyacı olduğu (**birincil anahtar**) ve numaraları kimsenin elle vermesine gerek kalmadan `IDENTITY`'nin nasıl dağıttığı.

**Bugünkü kod:** beş kısa adım ve bilerek yaşanan iki hata.

---

## 🔁 3. Günü hatırla

- `UPDATE` ve `DELETE`, satırları bir `WHERE` ile, satırların **içeriğine** göre bulur.
- Bir endişeyle bitirmiştik: iki departmanın **adı aynıysa** ne olur? Tek bir `UPDATE` ikisini de değiştirir.

Bugün bu endişeyi imkânsız hâle getiriyoruz.

---

## 📖 Hikâye

Stüdyonun yeni bir test uzmanı var: QA sorumlusu **Priya**. İşi bir şeyleri bozmak ve çoktan başladı bile.

> **Priya:** Art departmanını ikinci kez ekledim. Hiçbir şey itiraz etmedi.
>
> **Hana:** Art *benim* departmanım! İkisinden hangisi gerçek?
>
> **Marek:** İkincisini sil gitsin.
>
> **Emre:** İkincisi hangisi? Birebir aynılar. Tablonun bildiği kadarıyla aynı satır iki kez var ve onları birbirinden ayıramaz.
>
> **Priya:** Yani suç tabloda, bende değil.
>
> **Emre:** Haklısın. Her satırın, yalnızca *onun* taşıdığı bir isim etiketi olmalı.

---

## 🧱 Birincil anahtar nedir?

**Birincil anahtar** (primary key), değeri **bir satırı ve yalnızca onu belirleyen** sütundur. PostgreSQL onun hakkında iki şeyi garanti eder:

| Garanti | Anlamı |
|---------|--------|
| **Benzersiz** | hiçbir iki satır aynı anahtara sahip olamaz |
| **NULL değil** | her satırın bir anahtarı vardır: bilinmeyen bir kimlik anlamsızdır |

Öğrenci numarasını düşün: iki öğrencinin adı aynı olabilir, numarası asla.

İyi bir anahtar ayrıca **kısadır**, **hiç değişmez** ve satırı belirlemekten **başka bir anlamı yoktur**. Departmanın adı kötü bir anahtardır: adları insanlar yazar, yanlışlıkla tekrar eder ve değişir ("Game Design" "Design" olur). O yüzden yalnızca anahtar olmak işi olan bir sütun ekleriz. Buna **vekil anahtar** (surrogate key) denir: yerine geçen bir kimlik.

### Numaraları kim dağıtır?

Numaraları insanlar yazarsa, aynı anda işe alım yapan iki kişi de `7` yazar. Bu yüzden işi veritabanına bırakırız: **`GENERATED ALWAYS AS IDENTITY`**, PostgreSQL'in her yeni satıra bir sonraki numarayı vermesini sağlar ve başka kimse veremez.
(Eski eğitimlerde aynı iş için `SERIAL` geçer; `IDENTITY` modern ve standart yoldur.)

---

## 🛠️ Kuralım

Adımları sırayla çalıştır (web sitesinde **Çalıştır** ya da **Tüm adımları çalıştır**) ve **Veritabanı paneline** bak.

### 1. Adım — sorun

```sql
-- file: 01_duplicate_trouble.sql
-- Day 4 / step 1: the problem: two rows that look exactly the same
INSERT INTO departments (department_name, floor, budget)
VALUES ('Art', 2, 180000.00);

SELECT * FROM departments WHERE department_name = 'Art';
```

- Aynı ad, aynı kat, aynı bütçe. PostgreSQL tek kelime etmeden kabul etti: bir departmanın benzersiz olması gerektiğini ona kimse söylemedi.

### 2. Adım — "ikincisini değiştir"

```sql
-- file: 02_which_one.sql
-- Day 4 / step 2: "change the second one"... but which one is the second?
UPDATE departments SET budget = 200000.00 WHERE department_name = 'Art';

SELECT * FROM departments WHERE department_name = 'Art';
```

- `UPDATE 2`: **iki satır da** değişti. Ada göre yazılan bir `WHERE`, birebir aynı iki satırdan birini seçemez.

### 3. Adım — her satıra bir kimlik ver

```sql
-- file: 03_add_identity_pk.sql
-- Day 4 / step 3: give every row an identity of its own
ALTER TABLE departments
    ADD COLUMN department_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY;

SELECT department_id, department_name, floor, budget
FROM departments
ORDER BY department_id;
```

- `ADD COLUMN department_id INTEGER` yeni sütunu ekler.
- `GENERATED ALWAYS AS IDENTITY` onu kendiliğinden doldurur: PostgreSQL **var olan sekiz satırın hepsini** kendisi 1'den 8'e numaralandırdı.
- `PRIMARY KEY` onu benzersiz ve NULL olmayan yapar. Panele bak: sütunun artık bir 🔑'i var ve "henüz birincil anahtar yok" notu gitti.
- `ORDER BY department_id` cevabı o numaraya göre sıralar. (Tablonun kendine ait bir sırası yoktur; sıralamayı 15. Gün düzgünce anlatıyor.)
- İki Art satırının artık **farklı** id'leri var: sonunda iki ayrı satır oldular.

### 4. Adım — artık tek satırı gösterebiliriz

```sql
-- file: 04_delete_one_art.sql
-- Day 4 / step 4: now we can point at exactly one row: the one with the larger id
DELETE FROM departments
WHERE department_id = (SELECT max(department_id) FROM departments WHERE department_name = 'Art');

SELECT department_id, department_name, budget
FROM departments
ORDER BY department_id;
```

- İçteki `SELECT max(department_id) …` iki Art id'sinden büyüğünü bulur ve `DELETE` yalnızca o satırı siler: `DELETE 1`. (Soru içinde soruya *alt sorgu* denir; 19. Gün açıklıyor.)
- Bundan sonra **`WHERE department_id = 7`** yalnızca tek bir satır anlamına gelebilir.

### 5. Adım — numaralar kendiliğinden dağılır

```sql
-- file: 05_identity_in_action.sql
-- Day 4 / step 5: new rows get their number automatically
INSERT INTO departments (department_name, floor, budget)
VALUES ('Production', 1, 70000.00)
RETURNING department_id, department_name;
```

- `department_id`'den hiç söz **etmedik**, yeni satır yine de bir tane aldı. `RETURNING` onu gösterir.
- **9**, 8 değil: 8 numara sildiğimiz satıra aitti ve numaralama asla geri dönmez. **Id'lerde boşluk olması normaldir.** Id bir etikettir, kaç satır olduğunu sayan bir sayaç değil.

### 6. Adım — id'yi kimse elle yazmaz *(bilerek hata verir)*

```sql
INSERT INTO departments (department_id, department_name, floor)
VALUES (99, 'Manual', 1);
```

- PostgreSQL reddeder: *cannot insert a non-DEFAULT value into column "department_id"*. Sütun `GENERATED ALWAYS`, yani numaralara yalnızca veritabanı karar verir. İki kişinin aynı numarayı yazmasını engelleyen tam olarak bu.

### 7. Adım — anahtar yinelemeyi reddeder *(bilerek hata verir)*

```sql
INSERT INTO departments (department_id, department_name, floor)
OVERRIDING SYSTEM VALUE
VALUES (1, 'Duplicate', 1);
```

- `OVERRIDING SYSTEM VALUE` 6. adımın bilerek yapılan istisnasıdır; artık id yazabiliriz ve `1` numaralı id zaten var.
- **Birincil anahtar** cevap verir: *duplicate key value violates unique constraint "departments_pkey"*. Birincil anahtar tam bunun için var: bir hatayı, veriyi bozmadan önce hataya çevirir.

---

## 🔍 Bir şey eksik — bilerek

Artık kimlikli **departmanlarımız** var. Ama stüdyonun **insanları** var ve her insan bir departmana ait. Bir kişi satırı *kendi* departman satırını nasıl gösterir? Az önce oluşturduğumuz id'lerle. **5. Gün** yabancı anahtarı tanıtıyor.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Birincil anahtar her satır için hangi iki şeyi garanti eder?</summary>

**Benzersizdir** (iki satır aynı anahtarı taşımaz) ve **NULL değildir** (her satırın bir tane vardır).
</details>

<details>
<summary>2. Kopya Art satırını silince yeni departman 8 değil 9 numarayı aldı. Bu bir sorun mu?</summary>

Hayır. Id bir etikettir, sayaç değil: yalnızca satırı belirlemesi gerekir. Boşluklar normaldir ve numaralama bir numarayı yeniden kullanmak için asla geri dönmez.
</details>

<details>
<summary>3. Birincil anahtarı zaten var olan bir satır eklemeye çalışırsan ne olur?</summary>

PostgreSQL *duplicate key value violates unique constraint* hatasıyla reddeder ve tablo değişmeden kalır.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

1. 1. katta, **150000.00** bütçeli bir **Management** departmanı ekle. Ona id **verme**. Hangi id'yi alıyor?
2. **Art** satırının id'sini bir `SELECT` ile bul, sonra Art'ın bütçesini `WHERE department_id = …` ile **190000.00** yap.
3. 6. ve 7. Adımı kendin çalıştır ve iki mesajı da oku. Her birinden şemanın hangi parçası sorumlu?
4. `INSERT INTO departments (department_name, floor) VALUES (NULL, 1);` komutunu dene. Çalışıyor. Bu, `department_name` sütunu hakkında sana ne söylüyor? (7. Gün bunu düzeltiyor.)

<details>
<summary>İpuçları</summary>

1. `INSERT INTO departments (department_name, floor, budget) VALUES ('Management', 1, 150000.00) RETURNING department_id;`
2. `SELECT department_id FROM departments WHERE department_name = 'Art';` sonra `UPDATE departments SET budget = 190000.00 WHERE department_id = <o id>;`
3. 6. Adım: `GENERATED ALWAYS` kimliği. 7. Adım: `PRIMARY KEY`.
4. Şimdilik yalnızca `department_id` korunuyor. `department_name` NULL kabul ediyor: şemaya kimse bunun olmaması gerektiğini söylemedi.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day04-primary-key/01_duplicate_trouble.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day04-primary-key/01_duplicate_trouble.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `05_…`'e kadar tekrar et. (Önce 1'den 3'e kadar olan günleri çalıştır: bugün onların tablosunun üzerine kuruluyor.)
</details>

---

**Sözlük:** birincil anahtar · benzersiz · `NOT NULL` · vekil anahtar · `GENERATED ALWAYS AS IDENTITY` · `SERIAL` · `OVERRIDING SYSTEM VALUE` · yinelenen anahtar hatası · alt sorgu

**Sıradaki:** 5. Gün — ilişkiler: yabancı anahtar ve stüdyonun ilk çalışanları.
