# 25. Gün — İndeksler: çokluğun içinde tek oyuncuyu bulmak

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** **indeks**in ne olduğunu, **B-tree**'nin her satırı okumadan bir değeri nasıl bulduğunu, **bileşik (composite)**, **kapsayan (covering)** ve **kısmi (partial)** indeksleri ve her indeksin bedelini.

**Bugünkü kod:** sekiz adım ve bilerek yaşanan iki hata.

---

## 🔁 4., 5. ve 23. Günleri hatırla

- 4. Gün: birincil anahtar benzersizdir. Veritabanı bunu bir indeksle sağlar.
- 5. Gün: yabancı anahtar iki tabloyu bağlar. Kendi başına indeks **oluşturmaz**.
- 23. Gün: `UPDATE` yeni bir satır sürümü yazar, eskileri `VACUUM` temizler.

---

## 📖 Hikâye

Eylül. Moonlit Harbor çıktı, Paper Kites'ın ücretsiz demosu da. Oyuncunun her oturumu bir satır oluyor.

> **Burak:** Merhaba, ben Burak. Sunuculara ben bakıyorum, yani gece nöbeti bende. Şimdiden yüz bin oturumumuz var. Gerçek çıkışlarda milyonlar olur.
>
> **Zeynep:** Destek ekibi bütün gün "4242 numaralı oyuncu ne yaptı?" diye soruyor. Biraz sürüyor.
>
> **Marek:** Daha büyük sunucu alın!
>
> **Burak:** Önce veritabanının ne yaptığına bakalım. Beş satırı bulmak için her satırı okuyor.

---

## 🧠 İndeks sıralı bir kestirme yoldur

![B-tree her katta tek bir dalı izler](b-tree.tr.svg)

İndeks yoksa veritabanı bütün tabloyu okur: **sequential scan** (sıralı tarama). İndeks, satırları gösteren ayrı ve **sıralı** bir yapıdır; kitabın sonundaki dizin gibi. Varsayılan türü **B-tree**'dir: her adımda kalanın çoğunu eleyen basık bir ağaç. Tablo iki katına çıkınca adım sayısı neredeyse hiç artmaz.

Veritabanına ne yapacağını `EXPLAIN` ile sorarsın. Bugün yalnızca **Seq Scan** ve **Index** kelimelerini oku; yarın planın tamamını okuyacağız.

---

## 🛠️ Adımlar

### 1. Adım — oturumlar

```sql
-- file: 01_play_sessions.sql
-- Day 25 / step 1: the game is live: 100 000 play sessions (millions in a real launch)
CREATE TABLE play_sessions (
    session_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    player_id  integer   NOT NULL,
    game_id    integer   NOT NULL REFERENCES games (game_id),
    started_at timestamp NOT NULL,
    minutes    integer   NOT NULL CHECK (minutes > 0),
    platform   text      NOT NULL,
    crashed    boolean   NOT NULL
);

-- made from arithmetic, not from random(), so everyone gets the same rows
INSERT INTO play_sessions (player_id, game_id, started_at, minutes, platform, crashed)
SELECT 1 + (n * 7919) % 20000,
       CASE WHEN n % 3 = 0 THEN 2 ELSE 1 END,
       TIMESTAMP '2027-09-01' + ((n * 7) % 43200) * INTERVAL '1 minute',
       1 + (n * 31) % 180,
       CASE WHEN (n * 11) % 10 < 5 THEN 'pc'
            WHEN (n * 11) % 10 < 8 THEN 'console'
            ELSE 'mobile' END,
       n % 97 = 0
FROM generate_series(1, 100000) AS n;

ANALYZE play_sessions;

SELECT count(*) AS sessions, count(DISTINCT player_id) AS players FROM play_sessions;
```

- `generate_series(1, 100000)` sayıları üretir, aritmetik de her sayıyı bir satıra çevirir. Herkeste aynı veri oluşur.

### 2. Adım — indeks yok

```sql
-- file: 02_without_index.sql
-- Day 25 / step 2: how would the database find one player? Ask for the plan.
EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions WHERE player_id = 4242;
```

- **Seq Scan**: 100 000 satırın hepsi okunur, 99 995'i filtreyle atılır.

### 3. Adım — B-tree indeksi

```sql
-- file: 03_btree.sql
-- Day 25 / step 3: an index on the column we search by
CREATE INDEX play_sessions_player_idx ON play_sessions (player_id);
ANALYZE play_sessions;

EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions WHERE player_id = 4242;

SELECT session_id, game_id, started_at, minutes, platform
FROM play_sessions
WHERE player_id = 4242
ORDER BY started_at;
```

- Plan artık **Bitmap Index Scan** diyor: indeks satırların yerini bulur, tablo yalnızca oradan okunur. 4242 numaralı oyuncunun beş oturumu.

### 4. Adım — bileşik indeks

```sql
-- file: 04_composite.sql
-- Day 25 / step 4: an index on two columns: sorted by game first, then by time
CREATE INDEX play_sessions_game_time_idx ON play_sessions (game_id, started_at);
ANALYZE play_sessions;

-- both columns: the index leads straight to the slice
EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions
WHERE game_id = 2
  AND started_at >= '2027-09-10' AND started_at < '2027-09-11';

-- the first column alone is half of the table or more: reading everything is cheaper
EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions WHERE game_id = 1;

-- the second column alone: the answer depends on the PostgreSQL version (see the notes below)
EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions
WHERE started_at >= '2027-09-10' AND started_at < '2027-09-11';
```

- `(game_id, started_at)` indeksi önce oyuna, her oyunun içinde de zamana göre sıralıdır; soyada, sonra ada göre sıralı telefon rehberi gibi.
- İki sütun birlikte: indeks kullanılır. Yalnızca `game_id = 1` tablonun üçte ikisidir, bu yüzden hepsini okumak daha ucuzdur. İndeks var diye kullanılmaz.
- Üçüncü plan yalnızca **ikinci** sütunu soruyor. Tarayıcındaki PostgreSQL yeterince yeni (18 ve sonrası) olduğu için iki oyun değerinin üstünden atlayarak (*skip scan*) yine indeksi kullanır. PostgreSQL 16 gibi eski sunucular **Seq Scan** cevabı verir. Buna güvenme: indeksi **ilk** sütununa göre tasarla.

### 5. Adım — `VACUUM`

```sql
-- file: 05_vacuum.sql
-- Day 25 / step 5: mark the pages that hold no old row versions (Day 23); step 6 needs it
VACUUM (ANALYZE) play_sessions;
```

- `VACUUM` bir transaction içinde çalışamaz, bu yüzden bu dosyada yalnızca o komut var. Sunucu bunu kendiliğinden de yapar (*autovacuum*).

### 6. Adım — kapsayan indeks

```sql
-- file: 06_covering.sql
-- Day 25 / step 6: a covering index carries the answer itself
CREATE INDEX play_sessions_player_minutes_idx ON play_sessions (player_id) INCLUDE (minutes);
DROP INDEX play_sessions_player_idx;

EXPLAIN (COSTS OFF)
SELECT sum(minutes) FROM play_sessions WHERE player_id = 4242;

SELECT sum(minutes) AS minutes_played FROM play_sessions WHERE player_id = 4242;
```

- `INCLUDE (minutes)` değeri indeksin içine koyar. Plan **Index Only Scan** diyor: tablonun okunmasına gerek yok.

### 7. Adım — kısmi indeks

```sql
-- file: 07_partial.sql
-- Day 25 / step 7: a partial index holds only the rows you search for: the crashes, about 1 %
CREATE INDEX play_sessions_crash_idx ON play_sessions (started_at) WHERE crashed;
ANALYZE play_sessions;

EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions
WHERE crashed AND started_at >= '2027-09-20'
ORDER BY started_at;

SELECT count(*) AS crashes_after_the_20th FROM play_sessions
WHERE crashed AND started_at >= '2027-09-20';
```

- Oturumların yalnızca %1'i çöküyor. `WHERE crashed` sadece onları indeksler, indeks minicik olur. Yalnızca `crashed` isteyen sorgulara yarar.

### 8. Adım — bedel

```sql
-- file: 08_cost.sql
-- Day 25 / step 8: indexes are not free: they take space, and every write must update them
SELECT pg_size_pretty(pg_relation_size('play_sessions')) AS the_table;

SELECT indexrelname AS index_name,
       pg_size_pretty(pg_relation_size(indexrelid)) AS size
FROM pg_stat_user_indexes
WHERE relname = 'play_sessions'
ORDER BY indexrelname;
```

- İndekslerin üçü de tablonun yaklaşık üçte biri büyüklüğünde. Her `INSERT` ve birçok `UPDATE` hepsini güncel tutmak zorunda.
- **Aradığın sütunu indeksle** (`WHERE`, `JOIN`, `ORDER BY`), kullanıldığını kontrol et, kullanılmayanı sil.

---

## 🚫 Başarısız olan iki komut *(bilerek)*

Tekrarlayan değerlerin üstüne benzersiz indeks:

```sql
CREATE UNIQUE INDEX one_session_per_player ON play_sessions (player_id);
```

- *could not create unique index*. Bir oyuncunun birçok oturumu var. Benzersiz indeks bir kestirme olduğu kadar veriyle ilgili bir kuraldır.

Aynı ad iki kez:

```sql
CREATE INDEX play_sessions_crash_idx ON play_sessions (started_at);
```

- *relation "play_sessions_crash_idx" already exists*. İndeksler tablolarla aynı ad alanını paylaşır. `CREATE INDEX IF NOT EXISTS` sessizce atlar ama yalnızca **ada** bakar, sütunlara değil.

---

## 🔍 Bir şey eksik — bilerek

Destek ekibi memnun. Ama oyun başına dakikaları sayan pano hâlâ yavaş ve `EXPLAIN` yalnızca **niyeti** gösteriyor. Her parça gerçekte ne kadar sürüyor, gerçekte kaç satırla karşılaşıyor? Bu **26. Gün**: `EXPLAIN ANALYZE`.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. B-tree her satırı okumadan tek bir oyuncuyu nasıl bulabiliyor?</summary>

Değerleri bir ağaçta sıralı tutar; her kat kalan değerlerin çoğunu eler.
</details>

<details>
<summary>2. <code>(game_id, started_at)</code> üzerinde bir indeks var. Hangi arama için kurulmuştur?</summary>

Zaman aralığı olsun olmasın, önce `game_id`'yi sabitleyen aramalar için.
</details>

<details>
<summary>3. Veritabanı neden bazen bir indeksi görmezden gelir?</summary>

Tablonun büyük bir kısmı eşleşiyorsa hepsini okumak, oradan oraya atlamaktan ucuzdur.
</details>

<details>
<summary>4. Her fazladan indeksin bedeli nedir?</summary>

Disk alanı ve ekleme ile güncellemelerde fazladan iş.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Zeynep:** Her gün üç soru daha geliyor: bir oyuncunun oturumları zaman sırasıyla, mobil oturumlar tarihe göre ve bir departmanın çalışanları.

Önce bütün adımları çalıştır, sonra şunları oluştur:

1. `play_sessions (player_id, started_at)` üzerinde **benzersiz** bir indeks: bir oyuncu aynı dakikada iki oturum başlatamaz.
2. `play_sessions (started_at)` üzerinde yalnızca mobil oturumlar için **kısmi** bir indeks.
3. Henüz indeksi olmayan `employees (department_id)` yabancı anahtarına bir indeks.

<details>
<summary>İpuçları</summary>

1. `CREATE UNIQUE INDEX … ON play_sessions (player_id, started_at);`
2. `… WHERE platform = 'mobile'`.
3. `CREATE INDEX … ON employees (department_id);`
</details>

<div data-widget="checks">

*Web sitesinde **Çalışmamı kontrol et** bu görevlerden hangilerinin tamam olduğunu gösterir.*

</div>

---

<details>
<summary>💻 Kendi bilgisayarında çalıştır (isteğe bağlı)</summary>

Web sitesi tarayıcının içinde gerçek bir PostgreSQL çalıştırır, hiçbir şey kurmana gerek yok.
Kendi sunucunu istiyorsan ve Docker'ı hiç kullanmadıysan [Ek A](../../appendix/a-docker/README.tr.md) ile başla. Dosyaları sırayla çalıştır:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day25-indexes/01_play_sessions.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day25-indexes/01_play_sessions.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `08_…`'e kadar tekrar et. (Önce 1'den 24'e kadar olan günleri çalıştır.) Sunucun tarayıcıdakinden eski bir PostgreSQL olabilir, bu yüzden bazı planlar farklı çıkabilir.
</details>

---

**Sözlük:** indeks · sequential scan · B-tree · bileşik indeks · kapsayan indeks · index only scan · kısmi indeks · `VACUUM`

**Sıradaki:** 26. Gün — `EXPLAIN ANALYZE`: pano neden bu kadar yavaş?
