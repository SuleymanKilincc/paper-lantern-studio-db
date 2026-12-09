# 10. Gün — ER diyagramından tablolara

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** bir ER çizimini tablolara dönüştüren sabit bir **tarif** ve bir satır silindiğinde onu gösteren satırlara ne olacağına nasıl karar verildiği.

**Bugünkü kod:** beş adım ve bilerek yaşanan iki hata.

---

## 🔁 8. ve 9. Günleri hatırla

- Bir çizimde **varlıklar**, **nitelikler**, **ilişkiler** ve **kardinalite** vardır.
- **1:N**, "çok" tarafında bir yabancı anahtardır. **1:1** buna `UNIQUE` ekler. **M:N** için ortada bir tablo gerekir.
- Geçen sefer tabloları tek tek, el yordamıyla kurduk. Bugün bunun yerine bir tarif kullanıyoruz.

---

## 📖 Hikâye

> **Priya:** Hataları bir sohbet kanalında takip ediyoruz. Dün üç kişi aynı hatayı düzeltti, oyunu çıkışta çökerten hatayı ise kimse düzeltmedi.
>
> **Marek:** `games` tablosuna `bugs` diye bir metin sütunu ekleyeyim. Bitti.
>
> **Priya:** Marek.
>
> **Hana:** Priya'nın az önce anlattığını çizeyim. Bir hata tek bir oyunda bulunur, tek bir kişi tarafından bildirilir ve düzeltmesi için tek bir kişiye verilir, ya da henüz kimseye verilmez.
>
> **Emre:** Güzel. Bugün bütün yolu, çizimden tabloya, bir tarifle yapıyoruz. Böylece zekâ gösterişi yapmamız gerekmiyor.

---

## 🧾 Tarif

![Üç çizim kalıbı ve her birinin dönüştüğü tablo şekli](recipe.tr.svg)

| # | Çizimde | Tablolarda |
|--:|---------|------------|
| 1 | Bir **varlık** | Bir **tablo** |
| 2 | Bir **nitelik** | Bir **sütun**; değer her zaman bilinmek zorundaysa `NOT NULL` |
| 3 | **Anahtar** nitelik | **Birincil anahtar** |
| 4 | Bir **1:N** ilişki | "Çok" tarafında, rolüyle adlandırılmış bir **yabancı anahtar**; her "çok" satırının bir tane olması şartsa `NOT NULL` |
| 5 | Bir **1:1** ilişki | Genellikle dolu olacağı tarafta yabancı anahtar **+ `UNIQUE`** |
| 6 | Bir **M:N** ilişki | İki yabancı anahtarlı bir **ara tablo**; ikisi birlikte birincil anahtar; ikilinin bilgileri sütun olur |
| 7 | **Birçok değeri** olan bir nitelik (bir çalışanın telefon numaraları) | Kendi tablosu, varlığa 1:N bağlı (12. Gün bunu kesinleştiriyor) |
| 8 | Her yabancı anahtar | Bir karar: gösterdiği satır silinirse ne olacak? |

1'den 7'ye kadar olanlar mekanik. 8. satır hâlâ düşünmen gereken tek yer ve bugünün ikinci yarısı.

---

## ✏️ Priya'nın çizimi

![Karga ayağı gösteriminde hata takibi](bugs-er.tr.svg)

- **Aynı iki kutu arasında iki çizgi.** Bir çalışan hata *bildirebilir*, bir çalışan hata *düzeltebilir*: iki farklı ilişki, yani her birinin kendi adı olan iki çizgi.
- Karşı uçtan okuyunca: bir hatayı **tam olarak bir** çalışan bildirir. Bir hata **sıfır ya da bir** çalışana atanır: henüz kimse üstlenmemiş olabilir.
- Bir hata **tam olarak bir** oyunda bulunur. Bir oyunda **sıfır ya da çok** hata olur.

---

## 🛠️ Kuralım

### 1. Adım — tarifi uygula

```sql
-- file: 01_create_bugs.sql
-- Day 10 / step 1: the drawing becomes a table. Every pointer is named after its role.
CREATE TABLE bugs (
    bug_id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title        VARCHAR(120) NOT NULL,
    severity     VARCHAR(10) NOT NULL
        CONSTRAINT severity_known CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status       VARCHAR(10) NOT NULL DEFAULT 'open'
        CONSTRAINT status_known CHECK (status IN ('open', 'fixed', 'wont_fix')),
    reported_on  DATE NOT NULL DEFAULT CURRENT_DATE,
    game_id      INTEGER NOT NULL REFERENCES games (game_id),
    reported_by  INTEGER NOT NULL REFERENCES employees (employee_id),
    assigned_to  INTEGER REFERENCES employees (employee_id)
);
```

- Tarifin 1–3. satırları: varlık, nitelikleri, anahtarı.
- Çizimdeki her çizgi için bir yabancı anahtar, toplam üç. `game_id` ve `reported_by` `NOT NULL`: "tam olarak bir". `assigned_to` boş kalabilir: "sıfır ya da bir".
- **`employees`'i gösteren iki anahtar var**, bu yüzden sütun adları tabloyu (`employee_id`) değil rolü söylüyor (`reported_by`, `assigned_to`).
- 7. Gün geri geliyor: `CHECK` izin verilen sözcükleri sınırlıyor, `DEFAULT` `status` ve tarihi dolduruyor.

### 2. Adım — Priya'nın ilk listesi

```sql
-- file: 02_report_bugs.sql
-- Day 10 / step 2: Priya's first bug list
INSERT INTO bugs (title, severity, game_id, reported_by, assigned_to) VALUES
    ('Ship sinks through the pier',        'high',     1, 7, 11),  -- Priya -> Mateus
    ('Save file corrupts on exit',         'critical', 1, 7,  1),  -- Priya -> Emre
    ('Typo in the credits',                'low',      1, 3, NULL),-- Hana  -> nobody yet
    ('Blurry texture on the harbor sign',  'medium',   1, 7, 12),  -- Priya -> Deniz
    ('Kite string clips through walls',    'medium',   2, 7,  4),  -- Priya -> Kenji
    ('Menu music loops twice',             'low',      2, 7,  6),  -- Priya -> Lucas
    ('Kite will not leave the ground',     'high',     2, 3,  1);  -- Hana  -> Emre

UPDATE bugs SET status = 'fixed' WHERE title = 'Typo in the credits';

SELECT bug_id, title, severity, status, game_id, reported_by, assigned_to
FROM bugs
ORDER BY bug_id;
```

- `status` ve tarih yazılmadı: varsayılanlar doldurdu. Yazım hatası hemen düzeltildi.
- Yine sayılar. Adları geri getirelim.

### 3. Adım — tek tablo, iki rol

```sql
-- file: 03_read_the_roles.sql
-- Day 10 / step 3: one table, two roles, so employees is joined twice
SELECT b.title,
       b.severity,
       g.title        AS game,
       r.full_name    AS reported_by,
       a.full_name    AS assigned_to
FROM bugs AS b
JOIN games AS g ON g.game_id = b.game_id
JOIN employees AS r ON r.employee_id = b.reported_by
LEFT JOIN employees AS a ON a.employee_id = b.assigned_to
ORDER BY b.bug_id;
```

- Aynı tablo iki **takma adla** (alias) iki kez geçiyor: `r` bildiren, `a` atanan. Takma ad, bir tablonun tek kullanımına verilen lakaptır.
- İkincisi `LEFT JOIN`, çünkü `assigned_to` boş olabilir. Düz bir `JOIN` olsaydı yazım hatası listeden kaybolurdu.

---

## 🗑️ 8. satır: silinince ne olur?

Veritabanı varsayılan olarak, başka satırlar hâlâ gösteriyorken bir satırı silmeyi **reddeder**. Bu güvenli, ama bazen gösteren satırların da onunla gitmesi ya da yalnızca bırakması gerekir. Karar her yabancı anahtar için senin:

| `ON DELETE` | Ne yapar | Ne zaman uygun |
|-------------|----------|----------------|
| *(hiçbiri)* / `NO ACTION` | Silmeyi reddeder | Gösteren satırlar kendi başlarına önemliyse |
| `CASCADE` | Gösteren satırları da siler | Onsuz hiçbir anlamları yoksa (oyunu olmayan bir atama) |
| `SET NULL` | Satırları tutar, göstericiyi boşaltır | Gösterici boş kalabiliyorsa ("olabilir") |

<div data-widget="on-delete">

| Kural | Hatası olan bir oyunu sil | Ne zaman uygun |
|-------|---------------------------|----------------|
| `NO ACTION` | Reddedilir, hiçbir şey değişmez | Hatalar kendi başlarına önemliyse |
| `CASCADE` | Oyun ve hataları gider | Bir hata, oyunu olmadan bir şey ifade etmiyorsa |
| `SET NULL` | Hatalar kalır, `game_id` boşalır | Yalnızca `game_id` boş kalabiliyorsa |

</div>

Kuralı iki soru seçer: **satır, gösterdiği satır olmadan bir anlam taşıyor mu?** ve **gösterici boş kalabilir mi?**

### 4. Adım — kuralları seç

```sql
-- file: 04_choose_delete_rules.sql
-- Day 10 / step 4: for each pointer, decide what happens when the row it points at is deleted
ALTER TABLE bugs
    DROP CONSTRAINT bugs_game_id_fkey,
    ADD CONSTRAINT bugs_game_id_fkey
        FOREIGN KEY (game_id) REFERENCES games (game_id) ON DELETE CASCADE,
    DROP CONSTRAINT bugs_assigned_to_fkey,
    ADD CONSTRAINT bugs_assigned_to_fkey
        FOREIGN KEY (assigned_to) REFERENCES employees (employee_id) ON DELETE SET NULL;

ALTER TABLE assignments
    DROP CONSTRAINT assignments_game_id_fkey,
    ADD CONSTRAINT assignments_game_id_fkey
        FOREIGN KEY (game_id) REFERENCES games (game_id) ON DELETE CASCADE;

SELECT conrelid::regclass::text AS child, pg_get_constraintdef(oid) AS rule
FROM pg_constraint
WHERE contype = 'f' AND conrelid IN ('bugs'::regclass, 'assignments'::regclass)
ORDER BY child, rule;
```

- Bir yabancı anahtarın kuralı değiştirilemez; bu yüzden eskisi silinip yenisi tek komutta ekleniyor.
- **İptal edilen bir oyun, hatalarını ve takım atamalarını da götürür** (`CASCADE`).
- **Ayrılan bir geliştiricinin hataları kalır ve sahipsiz olur** (`SET NULL`: `assigned_to` boş olabilir).
- `reported_by` varsayılanı koruyor: hata bildirmiş hiç kimse yanlışlıkla silinemez.

### 5. Adım — dene, sonra geri al

```sql
-- file: 05_try_delete_rules.sql
-- Day 10 / step 5: try the rules inside a transaction (then we undo everything)
BEGIN;

SELECT 'before' AS moment, (SELECT count(*) FROM assignments) AS assignments, (SELECT count(*) FROM bugs) AS bugs;

-- A game is cancelled: its assignments and its bugs go with it (CASCADE).
DELETE FROM games WHERE title = 'Paper Kites';
SELECT 'game deleted' AS moment, (SELECT count(*) FROM assignments) AS assignments, (SELECT count(*) FROM bugs) AS bugs;

-- An artist leaves: the bug stays, but nobody owns it any more (SET NULL).
DELETE FROM employees WHERE full_name = 'Deniz Yilmaz';
SELECT title, assigned_to FROM bugs WHERE title = 'Blurry texture on the harbor sign';

ROLLBACK;
```

- Dokuz atama ve yedi hata **beş ve dörde** iniyor: Paper Kites'ta dört takım üyesi ve üç hata vardı.
- Bulanık doku hatası hâlâ orada, `assigned_to` boş.
- `ROLLBACK` her şeyi geri koyuyor; ertesi gün eksiksiz bir stüdyoyla başlıyor.

---

## 🚫 Veritabanının hâlâ reddettikleri *(ikisi de bilerek hata verir)*

Hata bildirmiş olan Priya'yı sil (önce takımından çıkarıyoruz, böylece bizi yalnızca o kural durduruyor):

```sql
BEGIN;
DELETE FROM assignments WHERE employee_id = 7;
DELETE FROM employees WHERE full_name = 'Priya Raman';
ROLLBACK;
```

Kimsenin tanımlamadığı bir önem derecesiyle hata kaydet:

```sql
INSERT INTO bugs (title, severity, game_id, reported_by) VALUES ('Everything is on fire', 'urgent', 1, 7);
```

- Birincisi, `reported_by` üzerinde bıraktığın varsayılan kural. (İlk `DELETE` olmasaydı veritabanı bizi daha önce, 9. Gündeki takım atamasında durdururdu.) İkincisi, 1. Adımdaki `CHECK`.

---

## ✅ Şema kontrol listesi

- Her tablonun bir birincil anahtarı var.
- Çizimdeki her "zorunlu" `NOT NULL`; her "olabilir" değil.
- Her ilişki çizgisi bir yabancı anahtara, `UNIQUE` bir yabancı anahtara ya da bir ara tabloya dönüştü.
- Her yabancı anahtarın bir `ON DELETE` kararı var.
- Her yabancı anahtar sütunu rolüyle adlandırıldı.

---

## 🔍 Bir şey eksik — bilerek

Tarif bize her bilgiyi *nereye* koyacağımızı söylüyor. Her bilgiyi **doğru** tabloya koyup koymadığımızı söylemiyor. 1. Haftada unvanlar `employees` içinde duruyordu ve üç anomaliye yol açtı. **11. Gün**, o "bir şeyler yanlış" hissine kesin bir sınav veriyor: *X'i biliyorsam Y'yi de biliyor muyum?*

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Bir hata hem bir çalışan tarafından "bildirilir" hem de bir çalışana "atanır". Bu <code>bugs</code> tablosunda nasıl görünür?</summary>

`employees`'i gösteren, her biri rolüyle adlandırılmış iki yabancı anahtar sütunu: `reported_by` ve `assigned_to`.
</details>

<details>
<summary>2. <code>NOT NULL</code> bir sütun için <code>ON DELETE SET NULL</code> seçildi. Gösterdiği satırı silersen ne olur?</summary>

Silme başarısız olur: kural, dolu olması gereken bir sütunu boşaltmak istiyor. `SET NULL` yalnızca boş kalabilen göstericilere uygundur.
</details>

<details>
<summary>3. Bir oyun iptal edildi. <code>assignments.game_id</code> için en uygun kural hangisi?</summary>

`CASCADE`. Sütun birincil anahtarın yarısı, yani asla boş olamaz; oyunu olmayan bir atama da bir şey ifade etmez.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Priya:** Hataların konuşulması lazım. Bir hatanın birçok yorumu olabilir: kim yazdı, ne zaman, ne yazdı. Bir hata silinirse yorumları da gitsin.

Önce bütün adımları çalıştır, sonra:

1. Tarifi uygula: anahtar hangi tarafta? Hangi `ON DELETE`?
2. `comment_id` (identity birincil anahtar), `bug_id` (zorunlu, `bugs`'ı gösterir), `written_by` (zorunlu, `employees`'i gösterir), `body` (zorunlu metin) ve `written_at` (zorunlu, varsayılanı şimdi) sütunlu `bug_comments` tablosunu oluştur.
3. Bir hataya iki yorum ekle.
4. Silme kuralını kanıtla: `BEGIN … ROLLBACK` içinde o hatayı sil ve yorumları say.

<details>
<summary>İpuçları</summary>

1. Bir hata, çok yorum: anahtar yorumda durur ve bir yorum, hatası olmadan bir şey ifade etmez: `CASCADE`.
2. ```
   CREATE TABLE bug_comments (
       comment_id  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
       bug_id      INTEGER NOT NULL REFERENCES bugs (bug_id) ON DELETE CASCADE,
       written_by  INTEGER NOT NULL REFERENCES employees (employee_id),
       body        VARCHAR(500) NOT NULL,
       written_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
   );
   ```
3. ```
   INSERT INTO bug_comments (bug_id, written_by, body) VALUES
       (1, 7, 'Happens on every launch.'),
       (1, 11, 'Cannot reproduce on my machine.');
   ```
4. ```
   BEGIN;
   DELETE FROM bugs WHERE bug_id = 1;
   SELECT count(*) FROM bug_comments;
   ROLLBACK;
   ```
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day10-er-to-tables/01_create_bugs.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day10-er-to-tables/01_create_bugs.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `05_…`'e kadar tekrar et. (Önce 1'den 9'a kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** tarif · rol adı · takma ad (alias) · `ON DELETE` · `NO ACTION` · `CASCADE` · `SET NULL`

**Sıradaki:** 11. Gün — fonksiyonel bağımlılıklar: "X'i biliyorsam Y'yi de bilirim".
