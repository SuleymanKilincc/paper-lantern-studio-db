# 26. Gün — EXPLAIN ANALYZE: pano neden bu kadar yavaş?

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** `EXPLAIN ANALYZE` ile sorgu planı okumayı, **tahmini** ve **gerçek** satır sayısının ne olduğunu, bir sütuna uygulanan fonksiyonun indeksi neden devre dışı bırakabildiğini ve hazır bir toplamın (**denormalizasyon**) ne zaman bedeline değdiğini.

**Bugünkü kod:** altı adım ve bilerek yaşanan iki hata.

---

## 🔁 13., 18. ve 25. Günleri hatırla

- 13. Gün: normalleştirilmiş tasarım her bilgiyi bir kez saklar.
- 18. Gün: `GROUP BY` çok sayıda satırı grup başına bir toplama indirir.
- 25. Gün: indeks sıralı bir kestirme yoldur; `EXPLAIN` veritabanının ne yapmayı planladığını gösterir.

---

## 📖 Hikâye

Stüdyonun artık bir panosu var: ülkeye ve güne göre oynanan dakikalar. Zeynep her sabah açıyor ve her sabah bekliyor.

> **Zeynep:** Altı sayı istiyorum, ülke başına bir tane. Neden bu kadar sürüyor?
>
> **Marek:** Daha büyük sunucu. Söyleyip duruyorum.
>
> **Burak:** Büyük sunucu aynı boşa işi yapar, sadece daha hızlı yapar. `EXPLAIN` veritabanının ne planladığını söylüyordu. Bugün gerçekte ne yaptığını soracağız.

---

## 🧠 Plan bir ağaçtır, içten dışa okunur

`EXPLAIN` planı gösterir. `EXPLAIN ANALYZE` **komutu çalıştırır** ve tahminin yanına gerçeği yazar:

- İlk parantezdeki `rows=` **tahmindir**; istatistiklerden gelir (`ANALYZE` toplar).
- `actual rows=` gerçekte çıkan satır sayısıdır.
- `loops=` o adımın kaç kez çalıştığını söyler.

İçeri girintili her satır üstündeki satırı besler. Önce en derindeki satırları oku.

---

## 🛠️ Adımlar

### 1. Adım — oyuncular

```sql
-- file: 01_players.sql
-- Day 26 / step 1: 20 000 players to go with the sessions, "random" but the same for everybody
SELECT setseed(0.26);

CREATE TABLE players (
    player_id integer PRIMARY KEY,
    country   text    NOT NULL,
    joined_on date    NOT NULL
);

INSERT INTO players (player_id, country, joined_on)
SELECT n,
       (ARRAY['TR', 'PL', 'KR', 'SE', 'BR', 'JP'])[1 + floor(random() * 6)::int],
       DATE '2027-08-01' + floor(random() * 60)::int
FROM generate_series(1, 20000) AS n
ORDER BY n;

ANALYZE players;

SELECT country, count(*) AS players FROM players GROUP BY country ORDER BY country;
```

- `setseed` "rastgele" sayıları sabitler; oyuncuların herkesinkiyle aynı olur.

### 2. Adım — oyuncu başına bir arama

```sql
-- file: 02_one_lookup_per_player.sql
-- Day 26 / step 2: minutes per country, the way the dashboard does it: one lookup per player
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT p.country,
       sum((SELECT sum(s.minutes) FROM play_sessions AS s WHERE s.player_id = p.player_id)) AS minutes
FROM players AS p
GROUP BY p.country
ORDER BY p.country;
```

- **`loops=20000`** satırına bak: iç sorgu her oyuncu için bir kez çalıştı. 25. Günün indeksi sayesinde her biri ucuz, ama yirmi bin ucuz iş ucuz değildir.
- Gerçek programlarda çok sık görülen bir kalıptır: önce bir liste çek, sonra listedeki her öğe için bir soru daha sor.

### 3. Adım — tek bir join

```sql
-- file: 03_one_join.sql
-- Day 26 / step 3: the same answer with one join
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT p.country, sum(s.minutes) AS minutes
FROM players AS p
JOIN play_sessions AS s ON s.player_id = p.player_id
GROUP BY p.country
ORDER BY p.country;

SELECT p.country, sum(s.minutes) AS minutes
FROM players AS p
JOIN play_sessions AS s ON s.player_id = p.player_id
GROUP BY p.country
ORDER BY p.country;
```

- Artık her tablo **bir kez** okunuyor, hiçbir satır tekrarlanmıyor. En üstteki tahmini **maliyet (cost)** çok daha düşük.
- Burada **sequential scan** doğru seçimdir: soru zaten bütün oturumları istiyor.

### 4. Adım — sütuna fonksiyon

```sql
-- file: 04_function_on_a_column.sql
-- Day 26 / step 4: an index on the time, and two ways of asking for one day
CREATE INDEX play_sessions_started_idx ON play_sessions (started_at);
ANALYZE play_sessions;

-- a function around the column: the index cannot help
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT count(*) FROM play_sessions
WHERE started_at::date = '2027-09-10';

-- the column left alone, the day written as a range
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT count(*) FROM play_sessions
WHERE started_at >= '2027-09-10' AND started_at < '2027-09-11';
```

- İlk plan 100 000 satırın hepsini okuyan bir **Seq Scan**'dir ve **`Rows Removed by Filter`** bildirir: o sayı boşa giden iştir.
- İndeks `started_at`'e göre sıralıdır, `started_at::date`'e göre değil. Aynı soru aralık olarak yazılınca indeksi kullanır.
- İlk planda tahmini gerçekle de karşılaştır: veritabanı bir fonksiyon sonucunun kaç satıra uyacağını pek bilemez.

### 5. Adım — toplamları hazır tut

```sql
-- file: 05_summary_table.sql
-- Day 26 / step 5: keep the totals ready: one row per day and game (denormalisation on purpose)
CREATE TABLE daily_play_stats (
    play_date date    NOT NULL,
    game_id   integer NOT NULL REFERENCES games (game_id),
    sessions  integer NOT NULL,
    minutes   integer NOT NULL,
    PRIMARY KEY (play_date, game_id)
);

INSERT INTO daily_play_stats (play_date, game_id, sessions, minutes)
SELECT started_at::date, game_id, count(*), sum(minutes)
FROM play_sessions
GROUP BY started_at::date, game_id;

ANALYZE daily_play_stats;

EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT * FROM daily_play_stats WHERE play_date = '2027-09-10';

SELECT * FROM daily_play_stats WHERE play_date = '2027-09-30' ORDER BY game_id;
```

- `daily_play_stats` 100 000 yerine 60 satırdır: gün ve oyun başına bir tane. Pano bunların ikisini okur.
- Buna **denormalizasyon** denir: hesaplanabilen bir bilgi, değiştiğinden çok daha sık okunduğu için bilerek ikinci kez saklanır.

### 6. Adım — kopya bayatlar

```sql
-- file: 06_stale_and_refresh.sql
-- Day 26 / step 6: a copy goes stale; refresh the day that changed
INSERT INTO play_sessions (player_id, game_id, started_at, minutes, platform, crashed)
VALUES (4242, 1, TIMESTAMP '2027-09-30 22:15', 40, 'pc', false);

SELECT 'sessions' AS source, sum(minutes) AS minutes
FROM play_sessions WHERE game_id = 1 AND started_at >= '2027-09-30'
UNION ALL
SELECT 'summary', minutes FROM daily_play_stats WHERE game_id = 1 AND play_date = '2027-09-30'
ORDER BY source;

INSERT INTO daily_play_stats (play_date, game_id, sessions, minutes)
SELECT started_at::date, game_id, count(*), sum(minutes)
FROM play_sessions
WHERE started_at >= '2027-09-30' AND started_at < '2027-10-01'
GROUP BY started_at::date, game_id
ON CONFLICT (play_date, game_id)
DO UPDATE SET sessions = excluded.sessions, minutes = excluded.minutes;

SELECT * FROM daily_play_stats WHERE play_date = '2027-09-30' ORDER BY game_id;
```

- Yeni oturumdan sonra iki kaynak birbirini tutmuyor. Özet tablo kendini güncellemez.
- Yenileme yalnızca değişen günü, 14. Günün **UPSERT**'i ile yeniden hesaplar. Bunu kimin, ne sıklıkla çalıştıracağı artık birinin vermesi gereken bir karardır.

### ☁️ Bulut kutusu: yük tek sunucuyu aşarsa

Plan iyiyken sunucu hâlâ meşgulse iki yön vardır:

- **Dikey ölçekleme:** daha büyük makine (daha çok CPU, bellek, hızlı disk). Programında hiçbir şey değişmez, ama en büyük makinenin de bir sınırı vardır.
- **Yatay ölçekleme:** daha çok makine. Genelde ilk adım **okuma kopyasıdır (read replica)**: ana sunucudan (**primary**) her değişikliği alan ve pano gibi yalnızca okuyan sorulara cevap veren bir kopya. Yazmalar yine primary'ye gider.

Kopya bir an geride olabilir (**replication lag**); bu yüzden "az önce kaydettim, göster" için yanlış yerdir. Bulut sağlayıcıları birkaç tıkla kopya eklemeni sağlar; hangi sorgunun biraz eski olabileceğine yine sen karar verirsin.

![Ya daha büyük tek sunucu, ya da okuma kopyalı bir primary](scaling.tr.svg)

---

## 🚫 Bilerek hata veren iki komut

Çalıştırmadan süre ölçmek:

```sql
EXPLAIN (TIMING) SELECT * FROM players;
```

- *EXPLAIN option TIMING requires ANALYZE*. Komut çalışmıyorsa ölçülecek süre de yoktur.

Zaten dolu olan bir günü doldurmak:

```sql
INSERT INTO daily_play_stats (play_date, game_id, sessions, minutes)
VALUES ('2027-09-30', 1, 1, 1);
```

- *duplicate key value violates unique constraint "daily_play_stats_pkey"*. Birincil anahtar gün ve oyun başına tek toplam tutar. Yenileme bu yüzden `ON CONFLICT` diyor.

**Dikkat:** `DELETE` veya `UPDATE` üzerinde `EXPLAIN ANALYZE` onu gerçekten yapar. Transaction içine al ve geri al. Bu bir hata değil: içerideki sayım 0 gösterir, sonrasında satırlar yerindedir.

```sql
BEGIN;
EXPLAIN (ANALYZE) DELETE FROM daily_play_stats;
SELECT count(*) AS rows_inside_the_transaction FROM daily_play_stats;
ROLLBACK;
```

---

## 🔍 Bir şey eksik — bilerek

Marek panoyu herkes görsün istiyor, bu yüzden bütün veritabanını bütün stüdyoya açmak üzere. `employees` tablosunda maaşlar var. Bu **27. Gün**: view'ler, roller ve `GRANT`.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. <code>EXPLAIN ANALYZE</code>, <code>EXPLAIN</code>'in yapmadığı neyi yapar?</summary>

Komutu gerçekten çalıştırır; tahminlerin yanında gerçek satır sayısını ve loops değerini gösterir. Bir `DELETE` gerçekten siler.
</details>

<details>
<summary>2. Planda bir satır <code>loops=20000</code> diyor. Ne demek?</summary>

Adım, üstündeki adımın her satırı için bir kez olmak üzere 20 000 kez çalıştı. Diğer sayıları tek çalışma içindir.
</details>

<details>
<summary>3. <code>started_at::date = '2027-09-10'</code> neden <code>started_at</code> indeksini kullanamadı?</summary>

İndeks `started_at`'in sırasını bilir, `started_at::date`'in değil. Koşulu yalın sütun üzerinde bir aralık olarak yaz.
</details>

<details>
<summary>4. <code>daily_play_stats</code> gibi bir özet tablonun bedeli nedir?</summary>

Bilginin ikinci bir kopyasıdır. Birinin onu güncel tutması gerekir, yoksa eski sayılarla cevap verir.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod sevenlere)

> **Zeynep:** Destek ekibi bir oyuncunun toplamını anında istiyor; biri de `started_at::date` yazmaya devam edecek.

Önce bütün adımları çalıştır, sonra:

1. `play_sessions`'tan doldurulan `player_totals` tablosunu oluştur (`player_id` birincil anahtar, `sessions`, `minutes`).
2. 4242 numaralı oyuncuya yeni bir oturum ekle, sonra `player_totals`'ı o oyuncu için güncelle.
3. Sorguyu değiştirmeden `WHERE started_at::date = '2027-09-10'` koşulunun indeks kullanmasını sağlayan bir indeks oluştur.

<details>
<summary>İpuçları</summary>

1. `CREATE TABLE player_totals AS SELECT player_id, count(*) AS sessions, sum(minutes) AS minutes FROM play_sessions GROUP BY player_id;` sonra `ALTER TABLE player_totals ADD PRIMARY KEY (player_id);`
2. Yalnızca 4242'yi hesaplayan bir `INSERT … ON CONFLICT (player_id) DO UPDATE SET …`.
3. İndeks bir **ifade** üzerine de kurulabilir: `CREATE INDEX … ON play_sessions ((started_at::date));`
</details>

<div data-widget="checks">

*Sitede **Çalışmamı kontrol et** düğmesi hangi görevlerin bittiğini gösterir.*

</div>

---

<details>
<summary>💻 Kendi bilgisayarında çalıştır (isteğe bağlı)</summary>

Sitede gerçek bir PostgreSQL tarayıcının içinde çalışır, hiçbir şey kurman gerekmez.
Kendi sunucunu istiyorsan ve Docker'ı hiç kullanmadıysan [Ek A](../../appendix/a-docker/README.tr.md) ile başla. Dosyaları sırayla çalıştır:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day26-explain-and-large-data/01_players.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day26-explain-and-large-data/01_players.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

`06_…` dosyasına kadar diğerleri için tekrarla. (Önce 1-25. günleri çalıştır.)
</details>

---

**Sözlük:** sorgu planı · `EXPLAIN ANALYZE` · tahmin · loops · denormalizasyon · özet tablo · dikey ölçekleme · yatay ölçekleme · okuma kopyası · replication lag

**Sıradaki:** 27. Gün — maaşsız bir personel listesi.
