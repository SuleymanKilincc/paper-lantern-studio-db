# 8. Gün — ER modeli

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** bir işi **varlıklar**, **nitelikler**, **ilişkiler** ve **kardinalite** olarak anlatmak ve kurmadan önce çizmek.

**Bugünkü kod:** yalnızca okuyan dört sorgu ve bilerek yaşanan bir hata. Veritabanında hiçbir şey değişmiyor.

---

## 🔁 1. Haftayı hatırla

- Bir **tablo** tek tür şey tutar; **birincil anahtarı** her satırı adlandırır.
- **Yabancı anahtar** başka bir tablodaki satırı gösterir.
- Önce kurduk, sonra onardık (unvanları kendi tablosuna taşımak zorunda kaldık). Bu hafta önce düşünüyoruz.

---

## 📖 Hikâye

> **Marek:** Büyük haber: ocakta iki oyuna başlıyoruz! `employees` tablosuna bir `game` sütunu eklerim, yarına hazır.
>
> **Hana:** Benim sütunuma hangi oyun yazılacak? İkisine de çiziyorum.
>
> **Marek:** …`game2`?
>
> **Emre:** Geçen hafta önce kurup sonra düzelttik. Bu sefer önce çizelim. Kâğıtta bir çizgiyi taşımak bedava.
>
> **Hana:** Elimizdeki stüdyodan başlayabilir miyiz? Onu *görmek* istiyorum.

---

## 🧱 Dört sözcük

**Varlık–ilişki (ER) modeli**, bir işin neyin kaydını tuttuğunu gösteren bir çizimdir; tablolar ve SQL düşünülmeden önce yapılır. Evi yapmadan çizdiğin kat planı gibi: kâğıtta duvar kaydırmak bedava, sonradan kaydırmak değil.

| Sözcük | Cevapladığı soru | Cümlede… | Stüdyomuzda | Sonra neye dönüşür |
|--------|------------------|----------|-------------|--------------------|
| **Varlık** (entity) | Hangi şeylerin kaydını tutuyoruz? | bir isim | Çalışan, Departman, Unvan | tablo |
| **Nitelik** (attribute) | Her biri hakkında ne biliyoruz? | bir özellik | `full_name`, `floor` | sütun |
| **İlişki** (relationship) | Birbirine nasıl bağlılar? | bir fiil | çalışır, sahiptir | yabancı anahtar (ya da tablo) |
| **Kardinalite** (cardinality) | Kaçı kaçıyla eşleşir? | "bir", "çok" | bir departman, çok çalışan | o anahtarın kuralları |

*Çalışan* varlıktır, yani şeyin türü. Hana onun bir **örneği**dir (instance): bir satır.

**Varlık mı, nitelik mi?** Kendine ait bilgileri var mı diye sor. Kat yalnızca bir sayı, yani nitelik. Departmanın katı ve bütçesi var, yani varlık. Unvan da nitelik gibi görünüyordu; ta ki 6. Gün kendi satırına ihtiyacı olduğunu gösterene kadar.

---

## ✏️ Hana'nın çizimi

![Chen gösteriminde ER çizimi: Çalışan bir Departmanda çalışır ve bir Unvanı vardır](er-chen.tr.svg)

- **Dikdörtgen** = varlık. **Oval** = nitelik. **Altı çizili** nitelik = anahtar.
- **Eşkenar dörtgen** = ilişki. Çizgilerdeki **1** ve **N** = kardinalite (N "çok" demek).
- Çalışan'a bak: **`department_id` ovali yok**. Departman'a giden çizgi, kişinin nerede çalıştığını zaten söylüyor. O fazladan sütun ancak çizim tabloya dönüşürken ortaya çıkar (**10. Gün**).

---

## 🔢 Kardinalite: iki soru sor

İki varlık al ve **iki yönde de** sor: *bunlardan biri, ötekilerin birçoğuyla eşleşebilir mi?* İki cevap her şeyi belirler.

<div data-widget="cardinality">

| Çift | Birinci taraf çok alabilir mi? | İkinci taraf çok alabilir mi? | Tür |
|------|--------------------------------|-------------------------------|-----|
| Departman – Çalışan | evet (çok çalışan) | hayır (herkesin bir departmanı) | **1:N** |
| Unvan – Çalışan | evet (birçok kişi paylaşır) | hayır (herkesin bir unvanı) | **1:N** |
| Çalışan – Park yeri | hayır | hayır | **1:1** |
| Çalışan – Oyun | evet (birkaç oyun) | evet (bütün ekip) | **M:N** |

</div>

**Zorunlu mu, olabilir mi?** Sonra en küçük sayıyı sor. Her çalışanın bir departmanı **olmak zorunda** (`NOT NULL` budur). Bir departmanda ise **kimse olmayabilir**: Pazarlama'da henüz kimse yok. Buna **katılım** (participation) denir.

---

## 🐦 Aynı çizim, "karga ayağı" gösterimiyle

![Aynı modelin karga ayağı gösterimi](er-crowsfoot.tr.svg)

Bir kutuda dur ve çizginin **karşı** ucundaki işareti oku:

- Bir Departmanda **sıfır ya da çok** Çalışan vardır.
- Bir Çalışan **tam olarak bir** Departmanda çalışır.

İki çizim aynı şeyi söylüyor. İlki (Chen) kâğıtta düşünmek için iyidir ve derslerde yaygındır; karga ayağı daha derli topludur ve tasarım araçlarında yaygındır.

---

## 🛠️ Veritabanına sor

Veritabanın bu çizimin bir hâlini zaten içinde taşıyor. Ona soralım.

### 1. Adım — varlıklar

```sql
-- file: 01_find_entities.sql
-- Day 8 / step 1: which things do we keep records about?
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

- `information_schema`, veritabanının kendisini anlatan hazır görünümlerdir: veri hakkındaki veri, adı **üst veri** (metadata).
- Üç tablo, üç dikdörtgen.

### 2. Adım — nitelikler

```sql
-- file: 02_find_attributes.sql
-- Day 8 / step 2: which facts do we keep about each thing?
SELECT table_name, column_name, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;
```

- `is_nullable = NO` "bilinmek zorunda", `YES` "boş kalabilir" demek.
- `employees` altında `department_id` ve `job_id` de görünüyor. Bunlar kişi hakkında yeni bilgiler değil: iki ilişkinin sütun olarak yazılmış hâli.

### 3. Adım — ilişkiler

```sql
-- file: 03_find_relationships.sql
-- Day 8 / step 3: which things are connected? Every foreign key is one relationship.
SELECT conrelid::regclass::text   AS from_table,
       confrelid::regclass::text  AS to_table,
       pg_get_constraintdef(oid)  AS rule
FROM pg_constraint
WHERE contype = 'f'
ORDER BY from_table, to_table;
```

- `pg_constraint`, PostgreSQL'in kendi kural listesidir; `contype = 'f'` yalnızca yabancı anahtarları bırakır.
- İki satır, iki eşkenar dörtgen. Veritabanı panelindeki diyagram tam olarak bu listeden çiziliyor. O **tabloları** gösterir, yani Hana'nın çiziminin bir alt katını.

### 4. Adım — gerçekte kaç tane?

```sql
-- file: 04_count_per_department.sql
-- Day 8 / step 4: how many employees does each department have?
SELECT d.department_name, count(e.employee_id) AS people
FROM departments AS d
LEFT JOIN employees AS e ON e.department_id = d.department_id
GROUP BY d.department_id, d.department_name
ORDER BY people DESC, d.department_name;
```

- Kimi departmanda üç kişi var, kiminde bir, Pazarlama'da hiç. "Sıfır ya da çok" gerçek satırlarda böyle görünür.

> **Marek:** Game Design'da tam bir kişi var. Demek ki Game Design için ilişki bire bir!
>
> **Emre:** Bugün öyle. Yarın ikinci bir tasarımcı al, hiçbir şey bozulmaz. Kardinalite stüdyonun neye **izin verdiğidir**, tabloda o an ne olduğu değil.

Veri bir kuralı **çürütebilir** ama asla kanıtlayamaz. Kurallar işi yürüten insanlardan gelir, o yüzden onlara sor.

### Marek kestirme deniyor *(bilerek hata verir)*

```sql
UPDATE employees SET department_id = '2,7' WHERE full_name = 'Hana Kim';
```

- Bir sütun tek bir sayı tutar, yani bir kişi **en fazla bir** departmanı gösterir. Departman için istediğimiz kural tam da bu.
- Oyunlarda ise bir kişi gerçekten birkaçında olabilir; bu şekil orada işe yaramaz.

---

## 🧾 Hikâyeden çizime

1. **İsimlerin** altını çiz: varlık adayları.
2. Her biri hakkındaki bilgileri topla: **nitelikler**. Kendine ait bilgisi olmayan bir isim büyük olasılıkla yalnızca bir niteliktir.
3. Varlıklar arasındaki **fiilleri** bul: **ilişkiler**.
4. Her ilişki için **iki soruyu**, ardından "zorunlu mu, olabilir mi?"yi sor.
5. Her varlığa bir **anahtar** ver.
6. Çizimi, işi bilen birine cümle cümle geri oku. Bir cümle kulağa yanlış geliyorsa çizim yanlıştır.

---

## 🔍 Bir şey eksik — bilerek

Marek'in oyunları henüz çizimde yok. Çalışan – Oyun **evet / evet**: çoka çok. Tek bir yabancı anahtar, hangi tabloya koyarsan koy bunu tutamaz. Neyin tutabildiğini **9. Gün** gösteriyor.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. "Oyuncular oyunlar hakkında yorum yazar." Hangi sözcük bir ilişkidir?</summary>

**yazar**. İsimler varlık adayıdır; onları bağlayan fiil ilişkidir. Yorumun kendi metni ve tarihi olduğu için o da büyük olasılıkla bir varlık olur.
</details>

<details>
<summary>2. Game Design'da bugün bir çalışan var. Öyleyse orada Departman – Çalışan bire bir midir?</summary>

Hayır. Kardinalite kuralların neye izin verdiğidir, tabloda bugün ne olduğu değil.
</details>

<details>
<summary>3. Çalışan üzerinde neden <code>department_id</code> ovali yok?</summary>

İlişki çizgisi bunu zaten söylüyor. Yabancı anahtar o çizgiyi saklamanın bir yoludur ve bir adım sonra kararlaştırılır.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Hana:** İnsanlara dizüstü bilgisayar veriyoruz. Her birinin seri numarası ve modeli var. Bir dizüstü aynı anda en fazla bir kişide olur, bazıları da dolapta bekler. Bir kişi birkaç tane alabilir.

1. Kâğıtta: varlığı, niteliklerini ve ilişkiyi çiz. İki soruyu, ardından her taraf için "zorunlu mu, olabilir mi?"yi cevapla.
2. Kur: `laptop_id` (identity birincil anahtar), `serial_number` (zorunlu, tekil), `model` (zorunlu) ve `employee_id` (`employees`'i gösterir, boş kalabilir) sütunlu bir `laptops` tablosu.
3. İki dizüstü ekle: biri Hana Kim'de, biri dolapta. Veritabanı panelindeki diyagramı izle.
4. Düşün: `employee_id` neden `NOT NULL` **olmamalı**?

<details>
<summary>İpuçları</summary>

1. Bir çalışan, çok dizüstü (1:N). Bir dizüstünün çalışanı **olmayabilir**; bir çalışanın da dizüstüsü olmayabilir.
2. ```
   CREATE TABLE laptops (
       laptop_id      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
       serial_number  VARCHAR(30) NOT NULL UNIQUE,
       model          VARCHAR(50) NOT NULL,
       employee_id    INTEGER REFERENCES employees (employee_id)
   );
   ```
3. ```
   INSERT INTO laptops (serial_number, model, employee_id)
   VALUES ('PL-001', 'ThinkPad T14',
           (SELECT employee_id FROM employees WHERE full_name = 'Hana Kim'));

   INSERT INTO laptops (serial_number, model) VALUES ('PL-002', 'MacBook Air');
   ```
4. Dolaptaki dizüstü kimsede değildir. `NOT NULL` bunu kaydetmeyi imkânsız kılardı.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day08-er-model/01_find_entities.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day08-er-model/01_find_entities.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `04_…`'e kadar tekrar et. (Önce 1'den 7'ye kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** varlık · örnek · nitelik · ilişki · kardinalite · katılım · Chen gösterimi · karga ayağı · üst veri

**Sıradaki:** 9. Gün — bire bir ve çoka çok ilişkiler, ve stüdyonun ilk iki oyunu.
