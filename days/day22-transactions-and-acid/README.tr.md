# 22. Gün — Transaction ve ACID: ya hepsi ya hiçbiri

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** birkaç komutu `BEGIN`, `COMMIT`, `ROLLBACK` ve `SAVEPOINT` ile tek bir **transaction** (işlem) haline getirmeyi ve **ACID**'in dört harfinin ne söz verdiğini. **4. Hafta başlıyor: gerçek dünya.**

**Bugünkü kod:** dört adım ve bilerek yaşanan iki hata.

---

## 🔁 7. ve 14. Günleri hatırla

- 7. Gün: `CHECK` kısıtı, negatif bütçe gibi kuralı bozan satırı reddeder.
- 14. Gün: upsert tek bir komutu iki kez çalıştırmayı güvenli yaptı. Bugün **birden çok** komutu birlikte güvenli yapıyoruz.

---

## 📖 Hikâye

Pazartesi, 4. Haftanın ilk günü.

> **Ingrid:** Pazarlamada artık insanlar var. Programming'in bütçesinden Marketing'e 10 000 aktarın.
>
> **Marek:** İki update. Bir dakikalık iş.
>
> **Priya:** Ya dizüstü ilkinden sonra kapanırsa?
>
> **Marek:** O zaman… Programming 10 000 eksilir, Marketing de alamaz.
>
> **Ingrid:** Bir hesaptan çıkıp hiçbir yere varmayan para. Asla olmaması gereken tek şey bu.
>
> **Emre:** O halde iki güncelleme **tek** bir iş olmalı. Ya ikisi de olur ya hiçbiri. Veritabanı buna transaction der.

---

## 🧠 Transaction ve ACID

![BEGIN, iki güncelleme, sonra COMMIT ikisini tutar ya da ROLLBACK hiçbirini](transaction.tr.svg)

`BEGIN` bir transaction açar, `COMMIT` içindeki her şeyi kalıcı yapar, `ROLLBACK` hepsini çöpe atar. Veritabanları dört söz verir; kısaltması **ACID**:

| Harf | Söz | Hikâyemizde |
|---|---|---|
| **A**tomicity (bölünmezlik) | ya hepsi ya hiçbiri | yarım aktarım yok |
| **C**onsistency (tutarlılık) | kurallar (anahtarlar, check'ler) transaction sonunda geçerli | negatif bütçe yok |
| **I**solation (yalıtım) | başkaları bitmemiş işini görmez | yarının dersi |
| **D**urability (kalıcılık) | `COMMIT` cevap verdiyse değişiklik çökmeden sağ çıkar | önce diskteki bir günlüğe yazıldı |

Aslında en başından beri transaction kullanıyorsun: `BEGIN` dışındaki tek bir komut kendi başına onaylanır (**autocommit**).

---

## 🛠️ Adımlar

### 1. Adım — önce

```sql
-- file: 01_before.sql
-- Day 22 / step 1: the budgets before anything moves
SELECT department_name, budget FROM departments ORDER BY department_name;

SELECT sum(budget) AS all_budgets FROM departments;
```

- Sekiz bütçe, toplamda **870 000.50**. Audio'nun bütçesi bilinmiyor ve `sum` onu atlıyor. Bu toplam bizim makbuzumuz: aktarım onu değiştirmemeli.

### 2. Adım — aktarım

```sql
-- file: 02_transfer.sql
BEGIN;
-- Day 22 / step 2: move 10 000 from Programming to Marketing, as one unit
UPDATE departments SET budget = budget - 10000 WHERE department_name = 'Programming';
UPDATE departments SET budget = budget + 10000 WHERE department_name = 'Marketing';
COMMIT;

SELECT department_name, budget FROM departments
WHERE department_name IN ('Marketing', 'Programming')
ORDER BY department_name;

SELECT sum(budget) AS all_budgets FROM departments;
```

- İki güncelleme `BEGIN` ile `COMMIT` arasında. Programming 240 000, Marketing 100 000 oldu ve toplam yerinden oynamadı.

### 3. Adım — kalıcı yapmadan önce bak

```sql
-- file: 03_rollback.sql
BEGIN;
-- Day 22 / step 3: inside a transaction you can look at a change before you keep it
UPDATE departments SET budget = 0;
SELECT sum(budget) AS inside_the_transaction FROM departments;
ROLLBACK;

SELECT sum(budget) AS after_rollback FROM departments;
```

- `WHERE`'siz `UPDATE` bütün bütçeleri 0 yaptı (Marek'in 3. Günden kâbusu). Transaction içinde bunu görebiliyoruz: toplam 0.
- `ROLLBACK` geri alır. Dikkatli biri riskli her değişiklikte böyle çalışır: `BEGIN`, değiştir, **bak**, sonra `COMMIT` ya da `ROLLBACK`.

### 4. Adım — `SAVEPOINT`

```sql
-- file: 04_savepoint.sql
BEGIN;
-- Day 22 / step 4: a savepoint is a bookmark inside a transaction
UPDATE departments SET budget = budget - 10000 WHERE department_name = 'Art';
UPDATE departments SET budget = budget + 10000 WHERE department_name = 'QA';
SAVEPOINT first_move;

UPDATE departments SET budget = budget - 50000 WHERE department_name = 'Art';
UPDATE departments SET budget = budget + 50000 WHERE department_name = 'Finance';
ROLLBACK TO SAVEPOINT first_move;
COMMIT;

SELECT department_name, budget FROM departments
WHERE department_name IN ('Art', 'Finance', 'QA')
ORDER BY department_name;
```

- Savepoint bir yer imidir. `ROLLBACK TO SAVEPOINT` yalnızca **sonrasında** yapılanları geri alır: ikinci, fazla büyük aktarım kaybolur, ilki kalır ve transaction `COMMIT`'e devam eder.
- Sonuç: Art 190 000, QA 90 000, Finance değişmedi.

---

## 🚫 Başarısız olan iki komut *(bilerek)*

Bir kuralı bozacak aktarım:

```sql
BEGIN;
UPDATE departments SET budget = budget + 100000 WHERE department_name = 'Marketing';
UPDATE departments SET budget = budget - 100000 WHERE department_name = 'QA';
COMMIT;
```

- QA sıfırın altına düşerdi, bu yüzden ikinci güncelleme `budget_not_negative` tarafından reddedilir. Şimdi `SELECT department_name, budget FROM departments;` çalıştır: Marketing 100 000'i de **almadı**. Bölünmezlik ve tutarlılık birlikte.

Var olmayan bir savepoint:

```sql
BEGIN;
ROLLBACK TO SAVEPOINT nowhere;
ROLLBACK;
```

- *savepoint "nowhere" does not exist*.

### Transaction içinde hata olunca ne olur

`psql`'de başarısız tek bir komut bütün transaction'ı **iptal durumuna** sokar. Bitirene kadar sonraki her komut reddedilir:

```text
BEGIN;
BEGIN
SELECT 1/0;
ERROR:  division by zero
SELECT 1;
ERROR:  current transaction is aborted, commands ignored until end of transaction block
COMMIT;
ROLLBACK
```

- Son satıra dikkat: `COMMIT` bile `ROLLBACK` cevabını veriyor. İptal olmuş bir transaction'dan hiçbir şey kalıcı olmaz. Web sitesi devam edebilesin diye hatalı transaction'ı senin yerine bitiriyor.

---

## 🔍 Bir şey eksik — bilerek

Ingrid'in aktarımı güvende. Ama Ingrid yalnız değil: yeni muhasebeci Omar aynı anda aynı bütçeleri açıyor. Ingrid henüz onaylamadan Omar ne görür? Bu **23. Gün**: yalıtım.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. İlk <code>UPDATE</code>'ten sonra, <code>COMMIT</code>'ten önce elektrik gidiyor. Veritabanında ne var?</summary>

İki değişiklik de yok. Bitmemiş transaction, sunucu yeniden açılınca geri alınır.
</details>

<details>
<summary>2. psql'de <code>BEGIN</code> içindeki bir komut hata veriyor ve sen <code>COMMIT</code> yazıyorsun. Ne olur?</summary>

PostgreSQL `ROLLBACK` cevabını verir: iptal olmuş bir transaction yalnızca atılabilir.
</details>

<details>
<summary>3. <code>ROLLBACK TO SAVEPOINT</code> neyi geri alır?</summary>

Yalnızca savepoint'ten sonra yapılan işi. Transaction açık kalır.
</details>

<details>
<summary>4. QA güncellemesi reddedilince Marketing'in para almasını ACID'in hangi harfi engeller?</summary>

Atomicity: ya transaction'ın tamamı ya hiçbiri. (Güncellemeyi reddeden `CHECK` ise consistency.)
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Ingrid:** Audio'nun nihayet bir bütçeye ihtiyacı var. Production'dan Audio'ya 15 000 aktarın. Tek transaction'da, lütfen.

Önce bütün adımları çalıştır, sonra:

1. **Tek** bir transaction'da Production'dan 15 000 al ve Audio'ya ver.
2. Audio'nun bütçesi bilinmiyor (NULL). 0'dan başlıyor say.
3. Bütün bütçelerin toplamı değişmemeli.

<details>
<summary>İpuçları</summary>

1. `BEGIN; UPDATE …; UPDATE …; COMMIT;`
2. `NULL + 15000`'i düşün (2. Gün). Aktarımından sonra Audio hâlâ NULL ise para buharlaşmıştır.
3. `COALESCE(budget, 0) + 15000`.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day22-transactions-and-acid/01_before.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day22-transactions-and-acid/01_before.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `04_…`'e kadar tekrar et. (Önce 1'den 21'e kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** transaction · `BEGIN` · `COMMIT` · `ROLLBACK` · `SAVEPOINT` · autocommit · atomicity · consistency · isolation · durability · write-ahead log

**Sıradaki:** 23. Gün — yalıtım ve MVCC: iki muhasebeci, tek bütçe.
