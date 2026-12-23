# 29. Gün — JSONB, NoSQL ve CAP: kayıt dosyaları ve skor tablosu

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** belgeleri bir **JSONB** sütununda saklamayı, **GIN** indeksiyle aramayı ve **belge** ile **anahtar-değer** depolarının, **CAP** ve **BASE**'in ne demek olduğunu.

**Bugünkü kod:** altı adım ve bilerek yaşanan iki hata.

---

## 🔁 6., 14. ve 25. Günleri hatırla

- 6. Gün: bir bilgiyi çok satırda tekrarlamak anomalilere yol açar.
- 14. Gün: her bağımsız bilgi kendi yerini alır.
- 25. Gün: indeks bir tür aramayı hızlandırır; bedeli yer ve yazma işidir.

---

## 📖 Hikâye

> **Marek:** Kayıt dosyasına her hafta yeni bir şey geliyor. Anahtarlar! Uçurtmalar! Hepsini tek kutuya koyalım.
>
> **Priya:** Kutuda `"level"` yerine `"levl"` yazarsa?
>
> **Burak:** İkiniz de haklısınız. Belge, biçimi değişen ve bütün olarak okunan veri için iyidir. Kurallarla korumak istediğin veri için kötüdür.

---

## 🧠 Sabit olan sütuna, değişen belgeye

![Veri saklamanın dört biçimi](stores.tr.svg)

**JSON**, veriyi iç içe geçebilen anahtar ve değerler olarak yazar: `{"level": 3, "inventory": ["lantern"]}`. PostgreSQL'in **`jsonb`** tipi bunu aranabilen ve indekslenebilen ikili bir biçimde saklar.

Pratik kural: join yaptığın, süzdüğün, topladığın ya da koruduğun şey **sütuna** aittir. Satırdan satıra değişen ve birlikte taşınan şey bir **belgede** yaşayabilir.

---

## 🛠️ Adımlar

### 1. Adım — kayıt dosyaları

```sql
-- file: 01_saves.sql
-- Day 29 / step 1: one save file per player, stored as a JSON document
CREATE TABLE player_saves (
    player_id integer PRIMARY KEY REFERENCES players (player_id),
    save      jsonb   NOT NULL CHECK (jsonb_typeof(save) = 'object')
);

INSERT INTO player_saves (player_id, save)
SELECT n,
       jsonb_build_object(
           'level', 1 + (n * 7) % 40,
           'coins', (n * 137) % 5000,
           'inventory', CASE WHEN n % 500 = 42 THEN jsonb_build_array('lantern', 'map', 'golden_key')
                             WHEN n % 3 = 0 THEN jsonb_build_array('lantern', 'map')
                             ELSE jsonb_build_array('lantern') END,
           'settings', jsonb_build_object('language', CASE WHEN n % 4 = 0 THEN 'tr' ELSE 'en' END)
       )
       -- only some saves have this key: a document needs no fixed columns
       || CASE WHEN n % 1000 = 7 THEN jsonb_build_object('kite_colour', 'red') ELSE '{}'::jsonb END
FROM generate_series(1, 20000) AS n;

ANALYZE player_saves;

SELECT count(*) AS saves FROM player_saves;
```

- `CHECK` yalnızca JSON **nesnelerini** kabul eder. Yabancı anahtar yine çalışır: oyuncu kutunun içindeki bir anahtar değil, bir sütundur.

### 2. Adım — içini okumak

```sql
-- file: 02_reading.sql
-- Day 29 / step 2: -> gives JSON, ->> gives text; missing keys give NULL
SELECT player_id,
       save -> 'level'                 AS level_json,
       (save ->> 'coins')::integer     AS coins,
       save -> 'inventory' ->> 0       AS first_item,
       save -> 'settings' ->> 'language' AS language,
       save ->> 'kite_colour'          AS kite_colour
FROM player_saves
WHERE player_id IN (7, 42)
ORDER BY player_id;
```

- `->` JSON, `->>` metin döndürür; sayı gerekiyorsa dönüştürürsün.
- 42 numaralı oyuncunun `kite_colour`'u yok. Sonuç hata değil, `NULL`.

### 3. Adım — içinde aramak

```sql
-- file: 03_searching.sql
-- Day 29 / step 3: who owns the golden key? @> means "contains"
EXPLAIN (COSTS OFF)
SELECT player_id FROM player_saves WHERE save @> '{"inventory": ["golden_key"]}';

SELECT count(*) AS owners FROM player_saves WHERE save @> '{"inventory": ["golden_key"]}';
```

- `@>` belgenin bu parçayı **içerip içermediğini** sorar. İndeks yoksa 40 tanesini bulmak için 20 000 kaydın hepsi okunur.

### 4. Adım — GIN indeksi

```sql
-- file: 04_gin_index.sql
-- Day 29 / step 4: a GIN index lists, for every key and value, the rows that contain it
CREATE INDEX player_saves_save_idx ON player_saves USING gin (save);
ANALYZE player_saves;

EXPLAIN (COSTS OFF)
SELECT player_id FROM player_saves WHERE save @> '{"inventory": ["golden_key"]}';

SELECT player_id FROM player_saves
WHERE save @> '{"inventory": ["golden_key"]}'
ORDER BY player_id
LIMIT 5;
```

- B-tree bütün değerleri sıralar. **GIN** indeksi (*generalised inverted index*) tersinden gider: her anahtar ve değer için onu içeren satırları listeler.

### 5. Adım — belgeyi değiştirmek

```sql
-- file: 05_changing.sql
-- Day 29 / step 5: change one key; the row is still rewritten as a whole
UPDATE player_saves
SET save = jsonb_set(save, '{level}', to_jsonb((save ->> 'level')::integer + 1))
WHERE player_id = 42;

UPDATE player_saves
SET save = save || '{"kite_colour": "blue"}'
WHERE player_id = 42;

SELECT jsonb_pretty(save) AS save FROM player_saves WHERE player_id = 42;
```

- `jsonb_set` tek bir yeri değiştirir; `||` iki nesneyi birleştirir.
- Bir anahtar değiştirdin ama PostgreSQL bütün satırın yeni bir sürümünü yazdı (23. Gün). Sık değişen büyük belgeler pahalıdır.

### 6. Adım — skor tablosu

```sql
-- file: 06_leaderboard.sql
-- Day 29 / step 6: the leaderboard: the top five by coins
SELECT rank() OVER (ORDER BY (s.save ->> 'coins')::integer DESC) AS place,
       s.player_id,
       p.country,
       (s.save ->> 'coins')::integer AS coins
FROM player_saves AS s
JOIN players AS p ON p.player_id = s.player_id
ORDER BY place, s.player_id
LIMIT 5;
```

- 21. Günün pencere fonksiyonları belgenin içinden gelen değerlerde de çalışır. Birinciliği dört oyuncu paylaşıyor.
- Yoğun bir oyun skor tablosunu sürekli okur; bu yüzden 26. Gündeki toplamlar gibi hızlı bir yerde hazır tutulur.

---

## 🧠 Veritabanının diğer biçimleri

**NoSQL**, tablolar etrafında kurulmamış veritabanlarının aile adıdır:

| Tür | Ne saklar | Neye uygun |
|-----|-----------|------------|
| Anahtar-değer | anahtarın altında bir değer | oturumlar, önbellek, sayaçlar, skor tabloları |
| Belge | JSON benzeri belgeler | biçimi değişen içerik |
| Geniş sütun | çok makineye bölünmüş dev tablolar | çok büyük olay akışları |
| Çizge (graph) | düğümler ve aralarındaki bağlar | arkadaşın arkadaşı, rotalar |

**CAP:** veritabanı birkaç makineye yayılmışsa ve aralarındaki ağ koparsa (**bölünme / partition**), hem her isteğe cevap veremez (**erişilebilirlik**) hem de her cevabın en güncel olduğunu garanti edemez (**tutarlılık**). Seçmek zorundadır.

**BASE** (*basically available, soft state, eventually consistent*), cevap vermeyi sürdüren ve kopyaların **biraz sonra** aynı hâle gelmesine izin veren sistemleri anlatır. Beğeni sayacı için uygundur, maaş için yanlıştır.

**Polyglot persistence**, her birini iyi yaptığı iş için olmak üzere birden fazla tür kullanmak demektir. Her ek depo, yedeklenecek, korunacak ve uyumlu tutulacak bir şey daha demektir; yalnızca bir nedenin varsa ekle. `jsonb` ile PostgreSQL belge ihtiyacını çoğu zaman tek başına karşılar.

### ☁️ Bulut kutusu: aynı depolar, başkası işletiyor

Bulut sağlayıcıları anahtar-değer önbelleklerini, belge veritabanlarını ve geniş sütun depolarını **yönetilen hizmet** olarak sunar: makinelerle, kopyalarla ve yedeklerle onlar ilgilenir. Anahtarları yine sen tasarlarsın, neyin biraz eski olabileceğine sen karar verirsin, okuduğun ve yazdığın kadar ödersin.

---

## 🚫 Bilerek hata veren iki komut

Bozuk JSON:

```sql
SELECT '{"level": 3,}'::jsonb;
```

- *invalid input syntax for type json*. `}` öncesindeki virgüle izin yok; `jsonb` sütunu bozuk belge tutmaz.

Nesne beklenen yere liste:

```sql
UPDATE player_saves SET save = '[1, 2]' WHERE player_id = 1;
```

- *violates check constraint "player_saves_save_check"*. Bizim `CHECK` olmasaydı her geçerli JSON kabul edilirdi.

---

## 🔍 Bir şey eksik — bilerek

Stüdyonun bildiği her şey Burak'ın masasının altındaki tek bir sunucuda. Eski ve ses çıkarmaya başladı. Bu **30. Gün**: yedekleme, migration ve buluta taşınma.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. <code>-&gt;</code> ile <code>-&gt;&gt;</code> arasındaki fark nedir?</summary>

Belgede daha derine inmek için `->`, değeri metin olarak almak için `->>` kullan.
</details>

<details>
<summary>2. Belgede olmayan bir anahtarı istersen ne olur?</summary>

Sonuç hiçbir uyarı olmadan `NULL` olur. Anahtardaki bir yazım hatası eksik veriyle aynı görünür.
</details>

<details>
<summary>3. JSONB sütunundaki GIN indeksi ne yapar?</summary>

Bu yüzden `@>` her belgeyi okumadan uyan satırları bulabilir.
</details>

<details>
<summary>4. CAP teoremi ağ bölünmesi sırasında dağıtık bir veritabanı için ne der?</summary>

İki parça konuşamayınca bir düğüm ya isteği reddeder ya da elindekiyle cevap verir; o da eski olabilir.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod sevenlere)

> **Hana:** 40. seviyedeki oyunculara rozet verelim. 42 numaralı oyuncuya da bir kâğıt uçurtma ekle, diğerleri kalsın.

Önce bütün adımları çalıştır, sonra:

1. Seviyesi 40 olan her kayda `"badge": "veteran"` ekle.
2. Belgenin **içindeki** seviyeye, sayı olarak bir indeks oluştur.
3. 42 numaralı oyuncunun envanterine, olanları kaybetmeden `"paper_kite"` ekle.

<details>
<summary>İpuçları</summary>

1. `UPDATE … SET save = jsonb_set(save, '{badge}', '"veteran"') WHERE (save ->> 'level')::integer = 40;`
2. `CREATE INDEX … ON player_saves (((save ->> 'level')::integer));`
3. `jsonb_set(save, '{inventory}', (save -> 'inventory') || '"paper_kite"')`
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day29-jsonb-nosql-cap/01_saves.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day29-jsonb-nosql-cap/01_saves.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

`06_…` dosyasına kadar diğerleri için tekrarla. (Önce 1-28. günleri çalıştır.)
</details>

---

**Sözlük:** JSON · `jsonb` · içerme · GIN · belge deposu · anahtar-değer deposu · NoSQL · CAP · BASE · polyglot persistence

**Sıradaki:** 30. Gün — yedekleme, migration ve bulut: son kriz.
