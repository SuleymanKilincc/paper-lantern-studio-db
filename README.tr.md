# Paper Lantern Studio — 30 Günde Veritabanı

> 🇬🇧 [English](README.md)

PostgreSQL'i ve daha önemlisi **veritabanlarının neden böyle tasarlandığını**, küçük bir oyun stüdyosunun veritabanını gün gün büyüterek öğren.

- **Önce teori ve mantık.** Her gün stüdyonun hikâyesinden bir parça anlatır, arkasındaki fikri açıklar ve ancak ondan sonra gereken kadar SQL gösterir.
- **Sıfırdan.** Önceden veritabanı bilgisi gerekmez.
- **İsteğe bağlı meydan okumalar.** Her gün, kod pratiği yapmak isteyenler için bir *Meydan okuma* bölümüyle biter.
- **Tarayıcında gerçek SQL çalıştır.** Eşlik eden web sitesi PostgreSQL'i sayfanın içinde çalıştırır, hiçbir şey kurmana gerek yok: **[database.suleymankilinc.com](https://database.suleymankilinc.com)**.

## 📅 Günler

| Gün | Konu | Ne öğreneceksin |
|----:|------|-----------------|
| 0 | [Veritabanı nedir?](days/day00-what-is-a-database/README.tr.md) | Büyük resim: bu kurs nedir, 30 gün sonra nerede olacaksın, veri ile enformasyon farkı, veritabanları neden var |
| 1 | [İlk tablon](days/day01-your-first-table/README.tr.md) | Satırlar, sütunlar ve değerler; şema ile veri; tabloyu sütun sütun büyütmek; sütun ve satır seçmek |
| 2 | [Veri tipleri ve NULL](days/day02-types-and-null/README.tr.md) | Gündelik tipler, para neden asla float olmaz, NULL gerçekte ne demek |
| 3 | [Veriyi değiştirmek: INSERT, UPDATE, DELETE](days/day03-changing-data/README.tr.md) | Satır eklemek, değiştirmek, silmek; WHERE'i unutursan ne olur |
| 4 | [Birincil anahtar ve IDENTITY](days/day04-primary-key/README.tr.md) | Her satırın neden kimliğe ihtiyacı var, IDENTITY numaraları nasıl dağıtır |
| 5 | [İlişkiler: yabancı anahtar, 1:N](days/day05-relationships/README.tr.md) | Satırlar birbirini nasıl gösterir, bire-çok ve veritabanı bu okları nasıl dürüst tutar |
| 6 | [Tekrar eden veri ve anomaliler](days/day06-anomalies/README.tr.md) | Kopyalanan bilgi neden bozulur (güncelleme, ekleme, silme anomalisi) ve bunu çözen tablo |
| 7 | [Kısıtlar](days/day07-constraints/README.tr.md) 🔥 | NOT NULL, UNIQUE, CHECK, DEFAULT ve ilk işe alım krizi |
| 8 | [ER modeli](days/day08-er-model/README.tr.md) | Varlık, nitelik, ilişki ve kardinalite: kurmadan önce stüdyoyu çizmek |
| 9 | [1:1 ve M:N ilişkiler](days/day09-one-to-one-many-to-many/README.tr.md) | Ara tablo, bileşik anahtar ve UNIQUE yabancı anahtar: stüdyonun ilk iki oyunu |
| 10 | [ER diyagramından tablolara](days/day10-er-to-tables/README.tr.md) | Tarif, aynı tabloya iki anahtar ve silinince ne olur (CASCADE, SET NULL): Priya'nın hata takip sistemi |
| 11 | [Fonksiyonel bağımlılıklar](days/day11-functional-dependencies/README.tr.md) | "X'i biliyorsam Y'yi de bilirim": bağımlılığı sayımla sınamak, kapanış ve anahtarlar |
| 12 | [Birinci normal form](days/day12-first-normal-form/README.tr.md) | Hücre başına tek değer: dağınık test oyuncusu tablosunu unnest, trim ve INSERT … SELECT ile temizlemek |
| 13 | [2NF ve 3NF](days/day13-second-and-third-normal-form/README.tr.md) | Bir tabloyu bağımlılıkları boyunca kesmek ve hiçbir şeyin kaybolmadığını kanıtlamak: test oyuncusu verisi |
| 14 | [🔥 2. işe alım dalgası: UPSERT, BCNF, 4NF](days/day14-upsert-and-bcnf/README.tr.md) | İK'nın eski tablosu: temizle, INSERT … ON CONFLICT ile birleştir ve sessizce kimin kaybolduğunu bul; bonus BCNF ve 4NF |
| 15 | [Filtreleme, sıralama, CASE, NULL tuzakları](days/day15-filtering-sorting-case-null/README.tr.md) | "Herkese junior ya da senior etiketi koy": WHERE, ORDER BY, LIMIT, LIKE, IN, BETWEEN, CASE ve NULL'ın cevabı değiştirdiği yerler |
| 16 | [INNER JOIN](days/day16-inner-join/README.tr.md) | "Kim hangi oyunda çalışıyor?": birleştirme, bir koşulla süzülmüş her satır çiftidir; eşi olmayan satırlar kaybolur, eşleşen çiftler çoğalır |
| 17 | [Dış birleştirmeler ve self join](days/day17-outer-and-self-joins/README.tr.md) | "Yöneticim kim?": LEFT, RIGHT ve FULL JOIN eşi olmayan satırları tutar; ON ile WHERE farkı; kendisiyle birleşen tablo |
| 18 | [GROUP BY ve HAVING](days/day18-group-by-and-having/README.tr.md) | "Departman başına kişi sayısı ve maaş toplamı": GROUP BY, HAVING, COUNT(*) ile COUNT(sütun) farkı, NULL maaşlarla SUM ve AVG |
| 19 | [Alt sorgular ve küme işlemleri](days/day19-subqueries-and-set-operations/README.tr.md) | "Hiçbir projede olmayan kim?": skaler alt sorgular, IN, EXISTS, NOT IN + NULL tuzağı, UNION, INTERSECT ve EXCEPT |
| 20 | [CTE'ler ve özyinelemeli CTE](days/day20-cte-and-recursive-cte/README.tr.md) | "Emre'den aşağı hiyerarşi": WITH ile adlandırılmış sorgular; özyinelemeli CTE'ler yönetici ağacında aşağı ve yukarı yürür |
| 21 | [🔥 3. işe alım dalgası: window fonksiyonları](days/day21-window-functions/README.tr.md) | Yarına rapor: sekiz yeni kişi, OVER ve PARTITION BY, sıralama, biriken toplam, LAG |
| 22 | [Transaction ve ACID](days/day22-transactions-and-acid/README.tr.md) | Departmanlar arası bütçe aktarımı: BEGIN, COMMIT, ROLLBACK, SAVEPOINT, ya hepsi ya hiçbiri |
| 23 | [İzolasyon ve MVCC](days/day23-isolation-and-mvcc/README.tr.md) | İki muhasebeci, tek bütçe: satır sürümleri, yalıtım seviyeleri, write skew, yeniden deneme |
| 24 | [Kayıp güncelleme, kilitler, deadlock](days/day24-locks-and-deadlock/README.tr.md) | 4. dalga: 200 kişi, tek limit; FOR UPDATE, deadlock, kilit sırası |
| 25 | [İndeksler](days/day25-indexes/README.tr.md) | Oyun yayında: 100 000 oturum; B-tree, bileşik, kapsayan, kısmi indeksler ve bedelleri |
| 26 | [EXPLAIN ve büyük veri](days/day26-explain-and-large-data/README.tr.md) | Pano neden yavaş? EXPLAIN ANALYZE, loops, indeksi devre dışı bırakan fonksiyon, özet tablo, ölçekleme |
| 27 | [View, roller ve GRANT](days/day27-views-roles-and-grant/README.tr.md) | Maaşsız personel listesi; roller, GRANT, SQL injection ve parametreler |
| 28 | [Fonksiyonlar ve trigger'lar](days/day28-functions-and-triggers/README.tr.md) | Bu maaşı kim değiştirdi? Fonksiyonlar, procedure, trigger ve denetim tablosu |
| 29 | [JSONB, NoSQL, CAP](days/day29-jsonb-nosql-cap/README.tr.md) | JSONB ile kayıt dosyaları ve GIN indeksi; belge ve anahtar-değer depoları, CAP, BASE |
| 30 | [🔥 Yedekleme, migration ve bulut](days/day30-backup-migrations-and-cloud/README.tr.md) | Yeni sunucuya taşınma: migration, pg_dump ve geri yükleme, her şeyin vardığını kontrol etme, zamanda bir noktaya dönüş |

Yeni günler yolda; plan için [yol haritasına](ROADMAP.md), karakterler için [kadroya](CAST.md) bak (İngilizce).

**Ek:** [A — Kendi bilgisayarında PostgreSQL (Docker)](appendix/a-docker/README.tr.md)

Her gün [`days/`](days/) altında kendi klasöründe durur:

```
days/day01-your-first-table/
├── README.md        ders (İngilizce)
├── README.tr.md     ders (Türkçe)
├── day.json         başlık, özet, kavramlar ve SQL adımlarının listesi; web sitesi kullanır
├── 01_*.sql …       SQL adımları, sırayla
└── *.svg            görseller (web/scripts/make-diagrams.mjs üretir)
```

## 💻 Kendi bilgisayarında çalıştır

Kursu takip etmek için web sitesi yeterli. Kendi PostgreSQL sunucunu istersen (Docker'a yeni misin? önce [Ek A](appendix/a-docker/README.tr.md)'yı oku):

1. [Docker Desktop](https://www.docker.com/products/docker-desktop/) kur.
2. `.env.example` dosyasını `.env` olarak kopyala ve kendi parolanı yaz.
3. Sunucuyu başlat (PostgreSQL 5433 portunda, pgAdmin http://localhost:5051 adresinde):

   ```bash
   docker compose up -d
   ```

4. Bir günün SQL dosyalarını sırayla çalıştır. Bash / Git Bash:

   ```bash
   docker exec -i company-postgres psql -U company_user -d company_db < days/day01-your-first-table/01_create_departments.sql
   ```

   PowerShell (`<` yönlendirmesi yoktur):

   ```powershell
   Get-Content days/day01-your-first-table/01_create_departments.sql | docker exec -i company-postgres psql -U company_user -d company_db
   ```

5. Keşfetmek için etkileşimli bir SQL ekranı aç:

   ```bash
   docker exec -it company-postgres psql -U company_user -d company_db
   ```

## 🌐 Web sitesi

Site [`web/`](web/) klasöründe (Vite + React + TypeScript + Tailwind; tarayıcıda PostgreSQL için [PGlite](https://pglite.dev)).
Dersleri doğrudan `days/` ve `appendix/` klasörlerinden okur; metin tek bir yerde yazılır. Bir dersteki kod bloğu dosyasıyla artık eşleşmezse derleme durur.

```bash
cd web
npm install
npm run dev
```
