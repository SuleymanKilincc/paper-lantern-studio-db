# 23. Gün — Yalıtım ve MVCC: iki muhasebeci, tek bütçe

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** bir transaction'ın aynı anda çalışan başka birinden ne görebildiğini: **yalıtım seviyeleri**, **anlık görüntüler (snapshot)**, satır sürümleri (**MVCC**) ve bazen doğru cevabın neden "tekrar dene" olduğunu.

**Bugünkü kod:** tek oturumlu dört adım, kaydedilmiş iki oturumlu altı hikâye ve bilerek yaşanan iki hata.

---

## 🔁 22. Günü hatırla

- Transaction ya hep ya hiçtir: `BEGIN` … `COMMIT` ya da `ROLLBACK`.
- ACID'deki **I**, yalıtım, bugüne kaldı: sen onaylamadan önce başkaları ne görür?

---

## 📖 Hikâye

Yayıncıdan yeni bir kural geldi: bütün departman bütçeleri toplamda **900 000'in altında** kalmalı.

> **Omar:** Merhaba, ben Omar, ikinci muhasebeci. Bütçelere Ingrid'le birlikte bakacağız.
>
> **Ingrid:** Korkarım aynı anda. Ay sonu.
>
> **Priya:** Peki sen bir değişikliğin yarısındayken Omar ne görüyor?
>
> **Hana:** Ve ikiniz aynı anda kaydete basarsanız ne görüyorsunuz? Gösterin.

---

## 🧠 Üstüne yazmak yok, sürüm var

![Bir satır, iki sürüm: her okuyan kendi anlık görüntüsünün izin verdiğini görür](mvcc.tr.svg)

PostgreSQL bir satırın üstüne yazmaz. `UPDATE` **yeni bir sürüm** yazar ve eskisini hâlâ ihtiyacı olan için saklar. Buna **MVCC** (çok sürümlü eşzamanlılık denetimi) denir. Sonucu: **okuyanlar yazanları, yazanlar okuyanları bekletmez**.

Hangi sürümü göreceğin **anlık görüntüne** bağlıdır; anlık görüntünün ne zaman alınacağına da yalıtım seviyesi karar verir:

| Seviye | Anlık görüntü | Tekrarlanamayan okuma | Phantom | Write skew |
|---|---|---|---|---|
| `READ COMMITTED` *(varsayılan)* | her komut için yenisi | olabilir | olabilir | olabilir |
| `REPEATABLE READ` | tek, ilk sorguda alınır | yok | yok | olabilir |
| `SERIALIZABLE` | tek, artı çakışma denetimi | yok | yok | yok |

**Kirli okuma** (onaylanmamış veriyi görmek) PostgreSQL'de hiç olmaz; `READ UNCOMMITTED` istesen bile. SQL standardı `REPEATABLE READ`'de phantom'a izin verir; PostgreSQL üretmez.

---

## 🛠️ Adımlar (tek oturum)

### 1. Adım — seviyen

```sql
-- file: 01_level.sql
-- Day 23 / step 1: which isolation level are you working at?
SHOW transaction_isolation;
```

- Varsayılan `read committed`.

### 2. Adım — bir satır sürümünü gör

```sql
-- file: 02_row_versions.sql
-- Day 23 / step 2: an UPDATE does not overwrite a row, it writes a new version of it
-- xmin = the transaction that made this version, ctid = where it sits
SELECT xmin, ctid, department_name, budget FROM departments WHERE department_name = 'Finance';

UPDATE departments SET budget = budget WHERE department_name = 'Finance';

SELECT xmin, ctid, department_name, budget FROM departments WHERE department_name = 'Finance';
```

- Güncelleme **hiçbir şey** değiştirmiyor ama sonrasında `xmin` ve `ctid` farklı: yeni yerde yeni bir sürüm yazıldı. Senin sayıların arkadaşınınkiyle aynı olmaz.
- Artık kimsenin göremeyeceği eski sürümleri sonradan **VACUUM** temizler.

### 3. Adım — kural

```sql
-- file: 03_the_rule.sql
-- Day 23 / step 3: the rule both accountants watch: all budgets together stay under 900 000
SELECT sum(budget) AS all_budgets,
       900000 - sum(budget) AS room_left
FROM departments;
```

- 870 000.50 kullanılmış, **29 999.50** kalmış.

### 4. Adım — tek bir anı gören rapor

```sql
-- file: 04_report_snapshot.sql
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
-- Day 23 / step 4: a report that should see one single moment, and change nothing
SHOW transaction_isolation;
SELECT count(*) AS departments, sum(budget) AS all_budgets FROM departments;
SELECT department_name, budget FROM departments WHERE budget >= 90000 ORDER BY department_name;
COMMIT;
```

- Üç sorgu, tek anlık görüntü; `READ ONLY` de raporun hiçbir şeyi değiştirmeyeceğini garanti eder.

---

## 👥 İki oturum, adım adım

Tarayıcındaki veritabanının yalnızca **bir** bağlantısı var; bu yüzden hikâyeler iki bağlantılı gerçek bir PostgreSQL'de kaydedildi. **Sonraki adım**'a bas, basmadan önce de cevabı tahmin et.

### A. Kirli okuma yok

<div data-widget="two-sessions">

| Ingrid (A oturumu) | Omar (B oturumu) | Ne oluyor |
|---|---|---|
| `BEGIN;` |  | Ingrid bir transaction açar. |
| `UPDATE departments`<br>`SET budget = budget + 10000`<br>`WHERE department_name = 'Finance';`<br>→ **UPDATE 1** |  | Ingrid Finance’i artırır. Henüz onaylanmadı. |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Finance';`<br>→ **60000.00** | Omar hâlâ eski değeri görür ve beklemez. |
| `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Finance';`<br>→ **70000.00** |  | Ingrid kendi bitmemiş değişikliğini görür. |
| `ROLLBACK;`<br>→ **ROLLBACK** |  | Ingrid vazgeçer. |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Finance';`<br>→ **60000.00** | Omar 70000 görmüş olsaydı, hiç var olmamış bir sayı okumuş olacaktı. |

</div>

### B. `READ COMMITTED`: aynı soru, iki cevap

<div data-widget="two-sessions">

| Ingrid (A oturumu) | Omar (B oturumu) | Ne oluyor |
|---|---|---|
|  | `BEGIN;` | Omar başlar. |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Production';`<br>→ **70000.00** | Production’a ilk bakış. |
|  | `SELECT count(*)`<br>`FROM departments`<br>`WHERE budget >= 90000;`<br>→ **5** | En az 90000’i olan beş departman var. |
| `UPDATE departments`<br>`SET budget = 95000`<br>`WHERE department_name = 'Production';`<br>→ **UPDATE 1** |  | Ingrid değiştirir; hemen onaylanır (autocommit). |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Production';`<br>→ **95000.00** | Aynı satır, aynı transaction, yeni değer: **tekrarlanamayan okuma**. |
|  | `SELECT count(*)`<br>`FROM departments`<br>`WHERE budget >= 90000;`<br>→ **6** | Aynı soru, cevapta bir satır fazla: **hayalet (phantom)**. |
|  | `COMMIT;`<br>→ **COMMIT** | Omar bitirir. |
| `UPDATE departments`<br>`SET budget = 70000`<br>`WHERE department_name = 'Production';`<br>→ **UPDATE 1** |  | Bütçeyi geri al. |

</div>

### C. `REPEATABLE READ`: tek anlık görüntü

<div data-widget="two-sessions">

| Ingrid (A oturumu) | Omar (B oturumu) | Ne oluyor |
|---|---|---|
|  | `BEGIN ISOLATION LEVEL REPEATABLE READ;` | Omar başlar. |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Production';`<br>→ **70000.00** | Production’a ilk bakış. |
|  | `SELECT count(*)`<br>`FROM departments`<br>`WHERE budget >= 90000;`<br>→ **5** | En az 90000’i olan beş departman var. |
| `UPDATE departments`<br>`SET budget = 95000`<br>`WHERE department_name = 'Production';`<br>→ **UPDATE 1** |  | Ingrid değiştirir; hemen onaylanır (autocommit). |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Production';`<br>→ **70000.00** | Hâlâ eski değer. |
|  | `SELECT count(*)`<br>`FROM departments`<br>`WHERE budget >= 90000;`<br>→ **5** | Hâlâ beş. Omar tek bir anlık görüntü okuyor. |
|  | `COMMIT;`<br>→ **COMMIT** | Omar bitirir. |
|  | `SELECT count(*)`<br>`FROM departments`<br>`WHERE budget >= 90000;`<br>→ **6** | Yeni transaction yeni durumu görür. |
| `UPDATE departments`<br>`SET budget = 70000`<br>`WHERE department_name = 'Production';`<br>→ **UPDATE 1** |  | Bütçeyi geri al. |

</div>

### D. Ayağının altında değişen satıra yazmak

<div data-widget="two-sessions">

| Ingrid (A oturumu) | Omar (B oturumu) | Ne oluyor |
|---|---|---|
|  | `BEGIN ISOLATION LEVEL REPEATABLE READ;` | Omar anlık görüntü alır. |
|  | `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Finance';`<br>→ **60000.00** | Omar artışı buna göre planlar. |
| `UPDATE departments`<br>`SET budget = budget + 5000`<br>`WHERE department_name = 'Finance';`<br>→ **UPDATE 1** |  | Ingrid daha hızlı. |
|  | `UPDATE departments`<br>`SET budget = budget + 1000`<br>`WHERE department_name = 'Finance';`<br>→ **ERROR: could not serialize access due to concurrent update** | Omar’ın anlık görüntüsü bu satır için eskidi. Veritabanı reddeder. |
|  | `ROLLBACK;`<br>→ **ROLLBACK** | Tek çıkış yolu. |
|  | `UPDATE departments`<br>`SET budget = budget + 1000`<br>`WHERE department_name = 'Finance';`<br>→ **UPDATE 1** | **Yeniden dene**: transaction’ı taze veriyle baştan çalıştır. |
| `SELECT budget`<br>`FROM departments`<br>`WHERE department_name = 'Finance';`<br>→ **66000.00** |  | İki artış da yerinde. |
| `UPDATE departments`<br>`SET budget = 60000`<br>`WHERE department_name = 'Finance';`<br>→ **UPDATE 1** |  | Bütçeyi geri al. |

</div>

### E. Write skew: ikisi de kuralı kontrol etti, kural bozuldu

<div data-widget="two-sessions">

| Ingrid (A oturumu) | Omar (B oturumu) | Ne oluyor |
|---|---|---|
| `BEGIN ISOLATION LEVEL REPEATABLE READ;` |  | Ingrid başlar. |
|  | `BEGIN ISOLATION LEVEL REPEATABLE READ;` | Omar başlar. |
| `SELECT sum(budget)`<br>`FROM departments;`<br>→ **870000.50** |  | Kalan yer: 29 999.50. |
|  | `SELECT sum(budget)`<br>`FROM departments;`<br>→ **870000.50** | Omar aynı boşluğu görür. |
| `UPDATE departments`<br>`SET budget = budget + 20000`<br>`WHERE department_name = 'Marketing';`<br>→ **UPDATE 1** |  | 20 000 sığıyor. |
|  | `UPDATE departments`<br>`SET budget = budget + 20000`<br>`WHERE department_name = 'QA';`<br>→ **UPDATE 1** | Omar’ın anlık görüntüsüne göre 20 000 o da sığıyor. Farklı satır, kimse beklemiyor. |
| `COMMIT;`<br>→ **COMMIT** |  | Ingrid kaydeder. |
|  | `COMMIT;`<br>→ **COMMIT** | Omar kaydeder. Hata yok. |
| `SELECT sum(budget)`<br>`FROM departments;`<br>→ **910000.50** |  | İkisi de kontrol ettiği halde **kural bozuldu**. |
| `UPDATE departments`<br>`SET budget = budget - 20000`<br>`WHERE department_name IN ('Marketing', 'QA');`<br>→ **UPDATE 2** |  | İkisini de geri al. |

</div>

- İkisi de diğerinin değiştirdiği satıra dokunmadı. Her karar **tek başına** doğruydu, **birlikte** yanlış. Buna **write skew** denir.

### F. Aynısı, `SERIALIZABLE` ile

<div data-widget="two-sessions">

| Ingrid (A oturumu) | Omar (B oturumu) | Ne oluyor |
|---|---|---|
| `BEGIN ISOLATION LEVEL SERIALIZABLE;` |  | Ingrid başlar. |
|  | `BEGIN ISOLATION LEVEL SERIALIZABLE;` | Omar başlar. |
| `SELECT sum(budget)`<br>`FROM departments;`<br>→ **870000.50** |  | Kalan yer: 29 999.50. |
|  | `SELECT sum(budget)`<br>`FROM departments;`<br>→ **870000.50** | Omar aynı boşluğu görür. |
| `UPDATE departments`<br>`SET budget = budget + 20000`<br>`WHERE department_name = 'Marketing';`<br>→ **UPDATE 1** |  | 20 000 sığıyor. |
|  | `UPDATE departments`<br>`SET budget = budget + 20000`<br>`WHERE department_name = 'QA';`<br>→ **UPDATE 1** | Omar’ın anlık görüntüsüne göre 20 000 o da sığıyor. Farklı satır, kimse beklemiyor. |
| `COMMIT;`<br>→ **COMMIT** |  | Ingrid kaydeder. |
|  | `COMMIT;`<br>→ **ERROR: could not serialize access due to read/write dependencies among transactions** | PostgreSQL ikisinin hiçbir sıraya dizilemeyeceğini fark etti. |
|  | `BEGIN ISOLATION LEVEL SERIALIZABLE;` | Omar yeniden dener. |
|  | `SELECT sum(budget)`<br>`FROM departments;`<br>→ **890000.50** | Artık yer yalnızca 9 999.50: 20 000 sığmıyor. |
|  | `ROLLBACK;`<br>→ **ROLLBACK** | Omar önce Ingrid’e sorar. |
| `UPDATE departments`<br>`SET budget = budget - 20000`<br>`WHERE department_name = 'Marketing';`<br>→ **UPDATE 1** |  | Bütçeyi geri al. |

</div>

- `SERIALIZABLE` şunu söz verir: sonuç, transaction'lar **sırayla** çalışmış gibidir. Bu mümkün değilse biri hata alır ve **yeniden denemek** zorundadır. Bu seviyeyi kullanan programın yeniden deneme döngüsü olmalı; yoksa seviye yarım kullanılmış olur.

---

## 🚫 Başarısız olan iki komut *(bilerek)*

Seviyeyi çok geç değiştirmek:

```sql
BEGIN;
SELECT 1;
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
ROLLBACK;
```

- *SET TRANSACTION ISOLATION LEVEL must be called before any query*. Anlık görüntü çoktan alınmış olabilir.

Salt okunur transaction'da yazmak:

```sql
BEGIN READ ONLY;
UPDATE departments SET budget = 0;
COMMIT;
```

- *cannot execute UPDATE in a read-only transaction*.

---

## 🔍 Bir şey eksik — bilerek

`SERIALIZABLE` çakışmayı yakalayıp "tekrar dene" diyor. Peki Ingrid ile Omar maaş bütçesini değiştirirken 200 kişi işe alınacaksa? Bütün gün yeniden denemek plan değildir. Bazen ikinci kişinin **beklemesini** isteriz. Bu **24. Gün**: kilitler ve iki kişinin birbirini beklemesi.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Ingrid bir satırı güncelliyor, henüz onaylamadı. Omar onu okursa ne olur?</summary>

Omar son onaylanmış sürümü hemen okur.
</details>

<details>
<summary>2. <code>READ COMMITTED</code>'da aynı <code>SELECT</code>'i bir transaction içinde iki kez çalıştırıyorsun. Cevaplar farklı olabilir mi?</summary>

Evet. Her komut kendi anlık görüntüsünü alır, arada onaylananları görür.
</details>

<details>
<summary>3. Write skew nedir?</summary>

İki transaction aynı veriyi okur, sonra her biri buna dayanarak farklı bir satırı değiştirir ve birlikte, ikisinin de kontrol ettiği bir kuralı bozar.
</details>

<details>
<summary>4. "could not serialize access" hatasından sonra program ne yapmalı?</summary>

Geri almalı ve okumalar dahil bütün transaction'ı baştan çalıştırmalı.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Priya:** Hangi seviyede ne olabileceğini yazın ki ay sonunda kimse ezberden hatırlamak zorunda kalmasın.

1. `problem`, `in_read_committed`, `in_repeatable_read`, `in_serializable` sütunlarıyla bir `isolation_answers` tablosu oluştur. Son üçü `boolean`: sorun o seviyede **PostgreSQL'de** olabilir mi?
2. Tam olarak şu adlarla dört satır ekle: `dirty read`, `non-repeatable read`, `phantom read`, `write skew`.

<details>
<summary>İpuçları</summary>

1. `CREATE TABLE isolation_answers (problem text PRIMARY KEY, …);` sonra dört satırlık tek bir `INSERT`.
2. Cevabın çoğu "Üstüne yazmak yok, sürüm var" altındaki tabloda. Kalanı tablonun altındaki paragrafta.
</details>

<div data-widget="checks">

*Web sitesinde **Çalışmamı kontrol et** bu görevlerden hangilerinin tamam olduğunu gösterir.*

</div>

---

<details>
<summary>💻 Kendi bilgisayarında çalıştır (isteğe bağlı)</summary>

Web sitesi tarayıcının içinde gerçek bir PostgreSQL çalıştırır, hiçbir şey kurmana gerek yok.
Kendi sunucunu istiyorsan ve Docker'ı hiç kullanmadıysan [Ek A](../../appendix/a-docker/README.tr.md) ile başla. İki oturumlu hikâyeleri oynamak için **iki terminal** aç ve ikisinde de `psql` başlat:

```bash
docker exec -it company-postgres psql -U company_user -d company_db
```

Bir terminal Ingrid, diğeri Omar. Komutları tablolardaki sırayla yaz. (Önce 1'den 22'ye kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** yalıtım seviyesi · anlık görüntü (snapshot) · MVCC · satır sürümü · kirli okuma · tekrarlanamayan okuma · phantom · write skew · serialization failure · yeniden deneme

**Sıradaki:** 24. Gün — kayıp güncelleme, kilitler ve deadlock: beklemek doğru cevap olduğunda.
