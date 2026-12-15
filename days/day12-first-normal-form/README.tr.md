# 12. Gün — Birinci normal form

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** düzenli tabloların ilk kuralı **hücre başına tek değer** ve dağınık bir tabloyu `unnest`, `trim` ve `INSERT … SELECT` ile satırlara temizlemek.

**Bugünkü kod:** beş adım ve bilerek yaşanan iki hata.

---

## 🔁 11. Günü hatırla

- `X → Y` demek: X'te aynı olan satırlar Y'de de aynı olmak zorunda.
- Bir **anahtar**, kendi satırının her sütununu belirler.
- Bugün sorun önce geliyor: bağımlılıklardan söz edebilmek için bile verinin "satır" ve "değer"in bir anlam taşıdığı bir biçimde olması gerekir.

---

## 📖 Hikâye

*Moonlit Harbor*'ın kapalı betası yaklaşıyor. Priya test oyuncuları için bir kayıt formu açtı.

> **Priya:** Bir günde kırk kişi kayıt oldu. Form aracı bir tablo olarak dışarı aktardı. Marek şimdiden "yükleyeceğim" diyor.
>
> **Marek:** Tek tablo, her sütun metin. İki dakika.
>
> **Priya:** "games" sütununa bak. *Moonlit Harbor, Paper Kites*. Cihazlar da: *phone, tablet*. Biri PC'yi büyük harfle yazmış. Elif iki kez kaydolmuş.
>
> **Emre:** Yükle, evet. Tablo olarak, dokunmadan. Sonra veritabanında SQL ile temizleriz; böylece temizlik tekrarlanabilir ve kontrol edilebilir olur.
>
> **Hana:** Neye temizleyeceğiz?
>
> **Emre:** Birinci normal forma. Bir tabloyu dürüst tutan kuralların ilki.

---

## 🧱 Birinci normal form ne diyor?

Bir tablo şu durumda **birinci normal formdadır (1NF)**:

1. **Her hücre tek bir değer taşır** (*atomik* değer), liste değil.
2. **Tekrarlayan sütun yoktur**: `device1`, `device2`, `device3` kılık değiştirmiş bir listedir.
3. **Her satır ayırt edilebilir**: bir anahtar vardır.
4. Satırların ve sütunların sırası bir anlam taşımaz.

| Tabloda | Sorun | Birinci normal formda |
|---------|-------|-----------------------|
| `games = 'Moonlit Harbor, Paper Kites'` | tek hücrede liste | oyun başına bir satır |
| `device1 = 'phone'`, `device2 = 'tablet'` | tekrarlayan sütunlar | cihaz başına bir satır |
| Elif için iki satır | tek kişi oldukları anlaşılamıyor | kişi ve oyun başına bir satır |

PostgreSQL bir sütunda liste saklayabilir (dizi, JSON). Buna izin var ve 29. Günde bunun ne zaman iyi bir fikir olduğunu göreceksin. Ama 1NF'nin verdiğini bırakmış olursun: kesin cevaplı basit sorular.

---

## 🛠️ Kuralım

### 1. Adım — tablo, geldiği gibi

```sql
-- file: 01_receive_the_sheet.sql
-- Day 12 / step 1: the play-testers' sign-up sheet, exactly as it arrived (everything is text)
CREATE TABLE tester_sheet (
    row_no       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tester_name  TEXT,
    email        TEXT,
    country      TEXT,
    currency     TEXT,
    games        TEXT,
    devices      TEXT
);

INSERT INTO tester_sheet (tester_name, email, country, currency, games, devices) VALUES
    ('Aylin Demir',     'aylin.demir@example.org',     'Turkey',  'TRY', 'Moonlit Harbor, Paper Kites', 'phone, tablet'),
    ('Noah Becker',     ' Noah.Becker@Example.org ',   'Germany', 'EUR', 'Moonlit Harbor',              'pc'),
    ('Sakura Ito',      'sakura.ito@example.org',      'Japan',   'JPY', 'Paper Kites',                 'switch,phone'),
    ('Diego Fernandez', 'diego.fernandez@example.org', 'Spain',   'EUR', 'Moonlit Harbor,Paper Kites',  'pc, phone'),
    ('Lars Olsen',      'lars.olsen@example.org',      'Norway',  'NOK', 'Paper Kites',                 'PC'),
    ('Elif Kaya',       'elif.kaya@example.org',       'Turkey',  'TRY', 'Moonlit Harbor',              'phone'),
    ('Elif Kaya',       'ELIF.KAYA@example.org ',      'Turkey',  'try', 'Paper Kites, Moonlit Harbor', 'phone, Tablet');

SELECT * FROM tester_sheet ORDER BY row_no;
```

- Her şey `TEXT`: bir tablo tipleri bilmez. Geldiği gibi tutuyoruz; bu "ham" tablo.
- İyi bak: `' Noah.Becker@Example.org '` boşluklu ve büyük harfli, `ELIF.KAYA@…`, `elif.kaya@…` ile aynı adres, bir para birimi `try`, iki sütun da virgüllü liste taşıyor, kimi boşluklu kimi boşluksuz.

### 2. Adım — bir hücreyi böl

```sql
-- file: 02_split_one_cell.sql
-- Day 12 / step 2: split a cell into pieces. The brackets show what each piece really contains.
SELECT row_no,
       tester_name,
       '[' || piece || ']' AS piece_as_typed,
       '[' || trim(piece) || ']' AS piece_trimmed
FROM tester_sheet, unnest(string_to_array(games, ',')) AS piece
ORDER BY row_no, piece;
```

- `string_to_array(games, ',')` metni her virgülden keser ve bir liste verir. `unnest(…)` bir listeyi **öğe başına bir satıra** çevirir.
- `FROM tester_sheet, unnest(…) AS piece` şu demek: her tablo satırı için, her parça başına bir sonuç satırı.
- Köşeli parantezler `[ Paper Kites]` önünde hâlâ bir boşluk olduğunu gösteriyor. `trim()` iki uçtaki boşlukları siler.

---

## ⚠️ İki liste, iki tablo

Her test oyuncusunun bir oyun listesi **ve** bir cihaz listesi var. Kişi, oyun ve cihaz başına bir satırı olan tek tablo yapmak cazip. Aylin iki oyunu iki cihazda oynuyor, yani 2 × 2 = **4 satır** alır, sanki her oyun her cihazda oynanmış gibi. Bunu bilmiyoruz. İki liste **birbirinden bağımsız**, o yüzden her birine kendi tablosu verilir. (14. Gün bu soruna adını verecek.)

### 3. Adım — oyunlar, içeri girerken temizlenir

```sql
-- file: 03_clean_the_games.sql
-- Day 12 / step 3: one row per tester and game, cleaned on the way in
CREATE TABLE playtests (
    email       VARCHAR(100) NOT NULL,
    tester_name VARCHAR(100) NOT NULL,
    country     VARCHAR(50)  NOT NULL,
    currency    CHAR(3)      NOT NULL,
    game_title  VARCHAR(100) NOT NULL REFERENCES games (title),
    PRIMARY KEY (email, game_title)
);

INSERT INTO playtests (email, tester_name, country, currency, game_title)
SELECT DISTINCT lower(trim(s.email)),
       trim(s.tester_name),
       trim(s.country),
       upper(trim(s.currency)),
       trim(piece)
FROM tester_sheet AS s, unnest(string_to_array(s.games, ',')) AS piece;

SELECT * FROM playtests ORDER BY email, game_title;
```

- `INSERT INTO … SELECT …` bir sorgunun döndürdüğü satırları ekler: veriyi bir tablodan diğerine taşımanın yolu.
- `lower(trim(email))` her adresi aynı hâle getirir; `upper(trim(currency))` `try`'ı düzeltir. `DISTINCT` da iki Elif kaydını her biri için tek satırda birleştirir.
- Birincil anahtar `(email, game_title)`: bir kişi bir oyunu bir kez oynar. `REFERENCES games (title)` çalışır çünkü `title` `UNIQUE`: bir yabancı anahtar yalnızca birincil anahtarı değil, herhangi bir benzersiz sütunu gösterebilir.
- 7 tablo satırı **9** satır oldu: kişi ve oyun başına bir tane.

### 4. Adım — cihazlar, kendi tablolarında

```sql
-- file: 04_clean_the_devices.sql
-- Day 12 / step 4: the devices are a second, independent list, so they get their own table
CREATE TABLE tester_devices (
    email   VARCHAR(100) NOT NULL,
    device  VARCHAR(10)  NOT NULL
        CONSTRAINT device_known CHECK (device IN ('phone', 'tablet', 'pc', 'switch')),
    PRIMARY KEY (email, device)
);

INSERT INTO tester_devices (email, device)
SELECT DISTINCT lower(trim(s.email)),
       lower(trim(piece))
FROM tester_sheet AS s, unnest(string_to_array(s.devices, ',')) AS piece;

SELECT * FROM tester_devices ORDER BY email, device;
```

- İkinci liste için aynı tarif. `lower()` `PC`'yi `pc`, `Tablet`'i `tablet` yapar.
- `CHECK`, bilinen cihazlar listesini dürüst tutar, tıpkı 7. Gündeki gibi.

### 5. Adım — soruyu yeniden sor

```sql
-- file: 05_ask_again.sql
-- Day 12 / step 5: questions that were hard on the sheet are now one exact line each

-- Who tests on a tablet? (no LIKE '%tablet%', no guessing)
SELECT email FROM tester_devices WHERE device = 'tablet' ORDER BY email;

-- How many tester and game pairs do we have, and how many separate testers?
SELECT count(*) AS tester_game_pairs, count(DISTINCT email) AS testers FROM playtests;
```

- "Kim tablette test ediyor?" artık tek ve kesin bir satır. Tabloda bu `LIKE '%tablet%'` idi; o da `tablets`, `graphics tablet` ve içinde bu sözcük geçen her şeyi yakalar.
- 9 test oyuncusu-oyun çifti, 6 ayrı test oyuncusu: Elif tek kişi.

---

## 🚫 Birinci normal formun artık reddettikleri *(ikisi de bilerek hata verir)*

Bir listeyi hücreye geri sokmayı dene:

```sql
INSERT INTO tester_devices (email, device) VALUES ('aylin.demir@example.org', 'phone,pc');
```

Aylin'in ilk oyununu ikinci kez ekle:

```sql
INSERT INTO playtests (email, tester_name, country, currency, game_title)
VALUES ('aylin.demir@example.org', 'Aylin Demir', 'Turkey', 'TRY', 'Moonlit Harbor');
```

- Birincisini `CHECK` reddeder: `phone,pc` bir cihaz değil. İkincisini birincil anahtar: o satır zaten var.

---

## 🔍 Bir şey eksik — bilerek

`playtests` tablosuna tekrar bak: Aylin'in adı ve ülkesi iki kez yazılı, her oyun için bir kez. "Turkey" ve "TRY" her Türk test oyuncusu için, her seferinde görünüyor. Bu tam olarak 11. Günün örüntüsü:

- `email → tester_name, country`: bir kişinin tek adı ve tek ülkesi var, ama anahtar `(email, game_title)`.
- `country → currency`: anahtara hiç bağlı değil.

Bu oklar, tablonun henüz "normal" olmamasının sebebi. **13. Gün** onların boyunca keser: ikinci ve üçüncü normal form.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Hangi hücre birinci normal formu bozar?</summary>

`devices = 'phone, tablet'`: tek hücrede iki değer. Birinci normal formda her hücre tam olarak bir değer taşır.
</details>

<details>
<summary>2. Her test oyuncusunun bir oyun listesi ve bundan bağımsız bir cihaz listesi var. Nasıl saklanmalı?</summary>

İki tabloda, her liste için bir tane. Tek tablo her oyun ile her cihaz arasında olmayan bir bağ uydurur ve satırları çoğaltır. `device1`, `device2` gibi tekrarlayan sütunlar da 1NF'yi bozar.
</details>

<details>
<summary>3. INSERT neden <code>lower(trim(email))</code> sonrasında <code>DISTINCT</code> kullanıyor?</summary>

Elif aynı e-postayı farklı yazarak iki kez kaydolmuş. Temizlik satırları eşitler ve `DISTINCT` birini tutar. O olmadan birincil anahtar ikinci satırı reddederdi.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Priya:** Forma yeni bir soru eklendi: "Hangi dilleri konuşuyorsun?" ve cevaplar yine liste.

Önce yeni sütunu ve ilk üç cevabı ekle:

```sql
ALTER TABLE tester_sheet ADD COLUMN languages TEXT;
UPDATE tester_sheet SET languages = 'Turkish, English' WHERE row_no = 1;
UPDATE tester_sheet SET languages = 'German,English'   WHERE row_no = 2;
UPDATE tester_sheet SET languages = 'Japanese'         WHERE row_no = 3;
```

Sonra:

1. `email` ve `language` sütunlu bir `tester_languages` tablosu oluştur, ikisinin birlikte birincil anahtar olduğu.
2. Onu `INSERT … SELECT` ile tablodan doldur; e-postaları diğer tablolardaki gibi temizle.
3. Beş satır çıkmalı: Aylin 2, Noah 2, Sakura 1.

<details>
<summary>İpuçları</summary>

1. ```
   CREATE TABLE tester_languages (
       email    VARCHAR(100) NOT NULL,
       language VARCHAR(30)  NOT NULL,
       PRIMARY KEY (email, language)
   );
   ```
2. 4. Adımla aynı tarif:
   ```
   INSERT INTO tester_languages (email, language)
   SELECT DISTINCT lower(trim(s.email)), trim(piece)
   FROM tester_sheet AS s, unnest(string_to_array(s.languages, ',')) AS piece;
   ```
3. Dili olmayan satırlar parça vermez, yani hiçbir şey eklemezler.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day12-first-normal-form/01_receive_the_sheet.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day12-first-normal-form/01_receive_the_sheet.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `05_…`'e kadar tekrar et. (Önce 1'den 11'e kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** birinci normal form (1NF) · atomik değer · tekrarlayan grup · `unnest` · `string_to_array` · `trim` · `INSERT … SELECT`

**Sıradaki:** 13. Gün — ikinci ve üçüncü normal form: okların boyunca kesmek.
