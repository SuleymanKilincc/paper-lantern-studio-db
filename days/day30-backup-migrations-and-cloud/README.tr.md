# 30. Gün — Yedekleme, migration ve bulut: taşınma

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** şemayı **migration**'larla değiştirmeyi, **yedekleme** ve **geri yüklemenin** nasıl çalıştığını, hiçbir şeyin kaybolmadığını nasıl kanıtlayacağını ve **zamanda bir noktaya dönüşün** ne sağladığını.

**Bugünkü kod:** beş adım ve bilerek yaşanan iki hata. Bu **son kriz**.

---

## 🔁 22., 27. ve 28. Günleri hatırla

- 22. Gün: transaction ya bütünüyle olur ya hiç olmaz.
- 27. Gün: roller ve grant'ler kimin ne yapabileceğini söyler.
- 28. Gün: denetim izi kimin neyi değiştirdiğini söyler.

---

## 📖 Hikâye

> **Burak:** Masamın altındaki sunucu ölüyor. Bu hafta bulutta yönetilen bir veritabanına taşınıyoruz.
>
> **Marek:** Kolay. Dosyaları kopyala, adresi değiştir.
>
> **Ingrid:** Ya sayılarımın yarısı varmazsa?
>
> **Emre:** O zaman bileceğiz; çünkü "her şey vardı" ne demek, taşınmadan **önce** yazacağız.

Kopyalamanın tam ortasında eski sunucu bir daha açılmamak üzere duruyor. Ekibin elinde, hazırladığı şeyler var.

---

## 🧠 Tekrar oynatılabilen değişiklikler, denenmiş kopyalar

![Tam yedek, ardından değişiklik günlüğü ve dönülecek bir nokta](recovery.tr.svg)

**Migration**, şemayı ya da veriyi değiştiren numaralı bir betiktir. Bir tablo, veritabanının hangi numaraları aldığını kaydeder; böylece aynı değişiklikler her kopyaya aynı sırayla uygulanır.

**Yedek**, **başka bir yerde** tutulan kopyadır. PostgreSQL'in `pg_dump`'ı bir veritabanını dosyaya yazar, `pg_restore` onu başka bir sunucuya yükler. Yedek ancak geri yüklenip kontrol edilince kanıtlanmış olur.

---

## 🛠️ Adımlar

### 1. Adım — migration günlüğü

```sql
-- file: 01_migration_log.sql
-- Day 30 / step 1: write down which changes this database already has
CREATE TABLE schema_migrations (
    version    integer PRIMARY KEY,
    name       text    NOT NULL,
    applied_on date    NOT NULL DEFAULT CURRENT_DATE
);

INSERT INTO schema_migrations (version, name)
VALUES (0, 'everything built on days 1 to 29');

SELECT version, name FROM schema_migrations ORDER BY version;
```

- 0 numaralı sürüm başlangıç noktasıdır: şimdiye kadar kurduğun her şey.

### 2. Adım — 1. migration

```sql
-- file: 02_migration_1.sql
BEGIN;
-- Day 30 / step 2: migration 1: players get a status. All of it happens, or none of it.
ALTER TABLE players ADD COLUMN status text;

UPDATE players SET status = 'active';

ALTER TABLE players ALTER COLUMN status SET NOT NULL;
ALTER TABLE players ALTER COLUMN status SET DEFAULT 'active';
ALTER TABLE players ADD CONSTRAINT players_status_check CHECK (status IN ('active', 'closed'));

INSERT INTO schema_migrations (version, name) VALUES (1, 'players get a status');
COMMIT;

SELECT version, name FROM schema_migrations ORDER BY version;
```

- Zorunlu yeni bir sütun için güvenli sıra: **ekle**, **doldur**, sonra **zorunlu kıl**.
- Günlük satırı aynı transaction içinde yazılır; günlük olmamış bir değişikliği olmuş gibi gösteremez.
- Büyük ve yoğun bir tabloda bu komutların bazıları bir süre kilit tutar (24. Gün). Gerçek ekipler o zaman migration'ı daha küçük adımlara böler.

### 3. Adım — "eksiksiz" ne demek?

```sql
-- file: 03_manifest.sql
-- Day 30 / step 3: before the move, note what "complete" looks like
CREATE TABLE move_manifest AS
SELECT 'employees' AS table_name, count(*) AS row_count, sum(salary) AS total FROM employees
UNION ALL
SELECT 'departments', count(*), sum(budget) FROM departments
UNION ALL
SELECT 'players', count(*), NULL FROM players
UNION ALL
SELECT 'play_sessions', count(*), sum(minutes) FROM play_sessions
UNION ALL
SELECT 'player_saves', count(*), NULL FROM player_saves;

SELECT * FROM move_manifest ORDER BY table_name;
```

- Taşınmadan önce not edilen satır sayıları ve birkaç toplam. Yapması ucuz; "iyi görünüyor"u evet ya da hayıra çevirir.

### 4. Adım — kontrolün provası

```sql
-- file: 04_restore_rehearsal.sql
-- Day 30 / step 4: rehearse the check on a copy (a copy inside the same server is NOT a backup)
DROP SCHEMA IF EXISTS restored CASCADE;
CREATE SCHEMA restored;

CREATE TABLE restored.employees AS TABLE public.employees;

-- something went wrong on the way: one person did not arrive
DELETE FROM restored.employees WHERE employee_id = 200;

SELECT m.row_count AS expected, (SELECT count(*) FROM restored.employees) AS arrived
FROM move_manifest AS m
WHERE m.table_name = 'employees';
```

- Bir satır eksik ve sayılar bunu hemen söylüyor.
- Bu yalnızca prova: aynı sunucudaki kopya o sunucuyla birlikte ölür.

### 5. Adım — bul ve onar

```sql
-- file: 05_find_the_difference.sql
-- Day 30 / step 5: which rows are missing? repair them, then check again
SELECT employee_id, full_name FROM public.employees
EXCEPT
SELECT employee_id, full_name FROM restored.employees
ORDER BY employee_id;

INSERT INTO restored.employees
SELECT * FROM public.employees
EXCEPT
SELECT * FROM restored.employees;

SELECT count(*) AS still_different
FROM (SELECT * FROM public.employees EXCEPT SELECT * FROM restored.employees) AS d;
```

- `EXCEPT` (19. Gün) asılda olup kopyada olmayanı listeler. Satır eklenmiş ya da değişmiş olabilecekse iki yönde de çalıştır.

### ☁️ Bulut kutusu: taşınmanın kendisi

**Yönetilen veritabanı**, bulut sağlayıcısının işlettiği PostgreSQL'dir: sunucuyu yamalar, yedek alır, hazır bekleyen bir kopya tutabilir. Ona taşınmak genelde şöyle olur:

1. Yeni veritabanını ve **rollerini** oluştur (roller döküme girmez).
2. Eskisinin **dökümünü al**, yenisine **geri yükle**.
3. Manifesti, yetkileri ve uygulamayı kontrol et.
4. Bağlantı adresini **SSL** ve yeni sırlarla değiştir.

**Zamanda bir noktaya dönüş (PITR):** PostgreSQL her değişikliği her şeyden önce **WAL**'a yazar (22. Gün). Tam bir yedek ile o günden beri saklanan günlük, veritabanını seçtiğin herhangi bir dakikadaki hâline getirebilir; örneğin `WHERE`'siz `DELETE`'ten bir dakika öncesine. Yönetilen hizmetler bunu bir ayar olarak sunar. **Ne kadar geriye** gittiğine bak ve ihtiyaç duymadan önce bir geri yükleme dene.

Sağlayıcı makineleri ayakta tutar. Neyin yedekleneceği, kimin görebileceği ve geri yüklemenin hiç denenip denenmediği yine senin sorularındır.

---

## 🚫 Bilerek hata veren iki komut

Ortasında bozulan bir migration:

```sql
BEGIN;
ALTER TABLE players ADD COLUMN nickname text;
ALTER TABLE players ADD COLUMN status text;
COMMIT;
```

- *column "status" of relation "players" already exists*. İlk komut çalışmıştı ama bütün transaction geri alındı. `nickname` sütunu yok; görmek için `SELECT * FROM players LIMIT 1;` çalıştır.

Aynı migration'ın iki kez kaydedilmesi:

```sql
INSERT INTO schema_migrations (version, name)
VALUES (1, 'players get a status');
```

- *duplicate key value violates unique constraint "schema_migrations_pkey"*. Bir betiğin iki kez çalışmasını engelleyen şey bu günlüktür.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Migration nedir?</summary>

Her değişiklik numaralı bir betik olarak yazılır ve veritabanı hangilerini zaten aldığını kaydeder.
</details>

<details>
<summary>2. Başarısız migration neden geride <code>nickname</code> sütunu bırakmadı?</summary>

PostgreSQL'de şema değişiklikleri de transaction'a bağlıdır; yarım kalmış bir migration olmaz.
</details>

<details>
<summary>3. Tek bir veritabanının <code>pg_dump</code>'ı neyi içermez?</summary>

Roller tek bir veritabanında değil, sunucuda yaşar. Onları `pg_dumpall` ile ayrıca dök.
</details>

<details>
<summary>4. Bir yedeğin çalıştığı ne zaman kanıtlanmış olur?</summary>

Hiç geri yüklenmemiş bir yedek, yedek değil umuttur.
</details>

</div>

---

## 🧩 Son kriz (isteğe bağlı, kod sevenlere)

> **Zeynep:** Yeni sunucu ayakta. Destek pazartesi başlıyor, pazarlama da bülten istiyor.

Önce bütün adımları çalıştır, sonra:

1. **2. migration**'ı tek bir transaction olarak yaz: `players` tablosuna `newsletter` (boolean, zorunlu, varsayılan `false`) eklensin ve günlük 2 numaralı sürümü kaydetsin.
2. `player_overview` view'ini oluştur: her oyuncu için `player_id`, `country`, `sessions` ve `minutes` (oturumu olmayanlar 0 görünsün).
3. View'i okuyabilen ama `players`'ın hiçbir sütununu okuyamayan `support_reader` rolünü oluştur.

Burada transaction (22. Gün), join ve gruplama (17. ve 18. Günler), view ve roller (27. Gün) ve migration (bugün) bir arada.

<details>
<summary>İpuçları</summary>

1. `BEGIN; ALTER TABLE players ADD COLUMN newsletter boolean NOT NULL DEFAULT false; INSERT INTO schema_migrations … ; COMMIT;`
2. `FROM players LEFT JOIN play_sessions … GROUP BY players.player_id`; `count(session_id)` ve `coalesce(sum(minutes), 0)`.
3. `CREATE ROLE support_reader NOLOGIN;` sonra yalnızca view'e `GRANT`.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day30-backup-migrations-and-cloud/01_migration_log.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day30-backup-migrations-and-cloud/01_migration_log.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

`05_…` dosyasına kadar diğerleri için tekrarla. (Önce 1-29. günleri çalıştır.)

Gerçek bir yedek alıp geri yüklemeyi denemek için (Docker kurulumunda, adımlardan sonra). Bu komutlar konteynerin içinde çalışır:

```bash
docker exec company-postgres pg_dump -U company_user -d company_db -Fc -f /tmp/company.dump
docker exec company-postgres createdb -U company_user company_new
docker exec company-postgres pg_restore -U company_user -d company_new /tmp/company.dump
docker exec company-postgres psql -U company_user -d company_new -c "SELECT count(*) FROM employees"
docker exec company-postgres pg_dumpall -U company_user --roles-only
```

Son komut rolleri listeler. Parola özetlerini de yazdırır; çıktısını sır olarak sakla. Kopyayı sonra `docker exec company-postgres dropdb -U company_user company_new` ile sil.
</details>

---

**Sözlük:** migration · yedek · geri yükleme · `pg_dump` · `pg_restore` · manifest · WAL · zamanda bir noktaya dönüş · yönetilen veritabanı

---

## 🎓 Otuz gün

1. Günde stüdyonun anahtarı bile olmayan tek bir departman tablosu vardı. Şimdi insanları, oyunları, oturumları ve kayıt dosyaları; birisi yorgunken de geçerli kuralları; join ve pencerelerle cevaplanan soruları; birbirinin üstüne yazmayan iki muhasebecisi; ve kötü bir günden sonra geri dönüş yolu var.

> **Hana:** Artık görebiliyorum. Hepsini.
>
> **Emre:** O zaman sıradakini çiz. Nereden başlayacağını biliyorsun: hangi şeyler var, onlar hakkında ne biliyoruz ve birbirleriyle nasıl ilişkililer?

Kendi konunla dene: bir kütüphane, bir spor kulübü, bir dükkân. ER modelini çiz (8. Gün), normal formları kontrol et (12-14. Günler), kur, doldur, soru sor ve bilerek kır.
