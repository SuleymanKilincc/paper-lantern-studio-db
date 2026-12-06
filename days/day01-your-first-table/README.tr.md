# 1. Gün — İlk tablon

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** her tablonun yapıldığı dört kelime (*tablo, satır, sütun, değer*), bir tablonun **şekli** ile **içeriği** arasındaki fark ve bir tablonun yalnızca ihtiyacın olan kısmını nasıl isteyeceğin.

**Bugünkü kod:** birkaç kısa SQL komutu, tek tek üst üste kurulur.

> Terimlerin İngilizcelerini parantez içinde veriyoruz; PostgreSQL'in hata mesajları İngilizce olduğu için onları da tanıman işine yarar. Depo İngilizce olduğu için **örnek veriler de İngilizce** (`Programming`, `Art` …).

---

## 🔁 0. Günü hatırla

- **Veri** ham gerçektir (`42`); bağlamını koruduğunda **enformasyona** dönüşür (*Ayşe 42. seviyeye ulaştı*).
- **Veritabanı** veriyi bulunabilecek, değiştirilebilecek ve güvenle paylaşılabilecek şekilde düzenli tutar.
- **VTYS** (PostgreSQL) onu yöneten kütüphanecidir; **SQL** de kütüphaneciye nasıl soru sorduğumuzdur.

Bugün raflarla tanışıyoruz: **tablolar**.

---

## 📖 Hikâye

Paper Lantern Studio az önce **Emre** (programcı), **Marek** (oyun tasarımcısı) ve **Hana** (sanatçı) tarafından kuruldu.
Henüz kimse işe alınmadı; ilk akşam stüdyonun departmanlarını bir beyaz tahtada planlıyorlar. Ertesi sabah:

> **Hana:** Dün akşam bütün departmanları tahtaya yazdım… temizlikçi silmiş! 😩
>
> **Marek:** Programming, Game Design, Art, Audio. Hepsi bu kadardı galiba?
>
> **Emre:** Tahta unutur. Listeyi bir veritabanına yazalım; hem de düzgünce, sütun sütun kuralım.

---

## 🧱 Bir tablonun anatomisi

Bir **ilişkisel veritabanı** (relational database) veriyi **tablolarda** tutar. Günün sonunda stüdyonun ilk tablosu şöyle görünecek:

![departments tablosu: bir sütun, bir satır ve bir değer etiketli](anatomy.tr.svg)

| Terim | Diğer adları | Resimde |
|-------|--------------|---------|
| **Tablo** (table) | ilişki (relation) | bütün tablo: `departments` |
| **Satır** (row) | kayıt (record), demet (tuple) | bir departman hakkındaki her şey, ör. `Art, 2` |
| **Sütun** (column) | nitelik (attribute), alan (field) | her satırın sahip olduğu bir tür bilgi, ör. `floor` |
| **Değer** (value) | hücre (cell) | bir satır hakkındaki tek bir bilgi, ör. `Art` |

Tabloyu beyaz tahtadan ayıran iki kural:

1. **Her satırın sütunları aynıdır.** Yalnızca Art departmanına bir "sevdiği renk" kutusu ekleyemezsin; o sütun ya her satır için vardır ya hiçbiri için.
2. **Her sütun tek bir tür değer tutar.** `floor` tam sayı, `department_name` metin tutar ve bu, veri gelmeden **önce** kararlaştırılır.

İkinci kural **şema** ile **veri** arasındaki farktır: şema şekildir (tablonun adı, sütunları ve tipleri; boş ama etiketli raflar); veri ise o raflara koyduğumuz satırlardır.

---

## 🛠️ Sütun sütun kuralım

Adımları sırayla çalıştır. Web sitesinde her bloğun altındaki **Çalıştır** düğmesine bas (ya da en üstteki **Tüm adımları çalıştır**'a).

### 1. Adım — tek sütunlu bir tablo

```sql
-- file: 01_create_departments.sql
-- Day 1 / step 1: a table with a single column
CREATE TABLE departments (
    department_name  VARCHAR(50)
);
```

- `CREATE TABLE departments` — `departments` adında yeni, boş bir tablo oluştur.
- Parantezin içi **sütunların** listesidir: önce ad, sonra **veri tipi**. `VARCHAR(50)` en fazla 50 karakterlik metin demektir. (2. Gün tamamen tiplerle ilgili.)
- Tablo artık var ama **sıfır satırı** var: raf hazır, kitap yok.

### 2. Adım — dört satır

```sql
-- file: 02_add_departments.sql
-- Day 1 / step 2: four rows, one value each
INSERT INTO departments (department_name) VALUES
    ('Programming'),
    ('Game Design'),
    ('Art'),
    ('Audio');
```

- `INSERT INTO departments (department_name)` — satır ekle, bu sütunu doldur.
- `VALUES`'tan sonraki her `( ... )` **bir satırdır**. Dört parantez, dört kayıt.
- Metin tek tırnak içine yazılır: `'Art'`.

### 3. Adım — bak

```sql
-- file: 03_look_at_departments.sql
-- Day 1 / step 3: look at everything in the table
SELECT * FROM departments;
```

- `SELECT` bir soru sorar, `*` "bütün sütunlar" demektir, `FROM departments` hangi tablo olduğunu söyler.
- Cevap da küçük bir tablodur: 4 satır × 1 sütun.

### 4. Adım — yeni bir soru, yeni bir sütun

> **Marek:** İki katımız var. Hangi departman nerede oturuyor?
>
> **Emre:** Tabloda bunun için henüz yer yok. Bir yer açalım.

Tablonun yeni bir tür bilgiye ihtiyacı var; bu yüzden **şeklini** değiştiriyoruz:

```sql
-- file: 04_add_floor_column.sql
-- Day 1 / step 4: the schema grows a new column
ALTER TABLE departments ADD COLUMN floor INTEGER;

SELECT * FROM departments;
```

- `ALTER TABLE ... ADD COLUMN floor INTEGER` — var olan bir tabloya tam sayılardan oluşan bir sütun ekle.
- Sonuca bak: satırlar hâlâ yerinde ama her `floor` **`NULL`**. NULL *"değer yok, henüz bilmiyoruz"* demektir. Sıfır da değildir, boş metin de. (2. Gün NULL'ı düzgünce anlatıyor.)
- Şema değişti, veri yerinde kaldı. **Şekil ile içerik ayrı şeylerdir ve şekil zamanla büyüyebilir.**

### 5. Adım — katları doldur

```sql
-- file: 05_fill_floors.sql
-- Day 1 / step 5: fill the new column, one department at a time
UPDATE departments SET floor = 1 WHERE department_name = 'Programming';
UPDATE departments SET floor = 1 WHERE department_name = 'Game Design';
UPDATE departments SET floor = 2 WHERE department_name = 'Art';
UPDATE departments SET floor = 2 WHERE department_name = 'Audio';

SELECT * FROM departments;
```

- `UPDATE departments SET floor = 1` — `floor` değerini değiştir …
- `WHERE department_name = 'Programming'` — … ama yalnızca bu koşulun doğru olduğu satırlarda.
- `WHERE` olmasaydı *her* satır aynı katı alırdı. Bu hatanın 3. Günde kendine ait bir dersi var.

---

## 🔎 Tablonun bir kısmını istemek

`SELECT *` her şeyi getirir. Çoğu zaman yalnızca bir kısmına ihtiyacın olur ve bir tabloyu kesmenin tam iki yolu vardır:

![Sütun seçmek tabloyu dikey, satır seçmek yatay keser](slicing.tr.svg)

### 6. Adım — tek bir sütun

```sql
-- file: 06_one_column.sql
-- Day 1 / step 6: only one column
SELECT department_name FROM departments;
```

`*` yerine istediğin sütunun adını yaz. Bütün satırlar gelir ama daha az sütunla: **dikey kesim**.

### 7. Adım — istediğin sütunlar, istediğin sırayla

```sql
-- file: 07_choose_columns.sql
-- Day 1 / step 7: the columns you want, in the order you want
SELECT floor, department_name FROM departments;
```

Cevaptaki sütunlar senin yazdığın sırayla gelir, tablodaki sırayla değil.

### 8. Adım — yalnızca bazı satırlar

```sql
-- file: 08_choose_rows.sql
-- Day 1 / step 8: only some rows
SELECT * FROM departments WHERE floor = 2;
```

`WHERE` yalnızca koşulun doğru olduğu satırları tutar: **yatay kesim**. (Filtrelemenin 15. Günde kendi dersi var.)

Her cevap yine bir tablodur; bu yüzden iki kesim birleştirilebilir: `SELECT department_name FROM departments WHERE floor = 2;`

Web sitesinde herhangi bir sonucun üzerine gel (ya da dokun): parmağının altındaki satır ve sütun ışıklanır ve adlarıyla gösterilir.

---

## 🔍 Bir şey eksik — bilerek

PostgreSQL'e iki departmanı birbirinden nasıl ayıracağını hiç söylemedik.
2. katta ikinci bir `Art` eklememizi ya da adı hiç olmayan bir satır eklememizi engelleyen hiçbir şey yok; üstelik o zaman `WHERE department_name = 'Art'` ikisini birden değiştirir.
Beyaz tahtanın da aynı zayıflığı vardı. Bunu 4. Günde düzelteceğiz; önce aşağıdaki meydan okumayla sorunu kendin gör.

---

## 💭 Düşün

Cevabı açmadan önce her birine bir cümleyle cevap ver.

<div data-widget="quiz">

<details>
<summary>1. <code>floor</code> bir satır mı, sütun mu? Peki <code>Game Design, 1</code>?</summary>

`floor` bir sütundur: her departmanın sahip olduğu bir nitelik. `Game Design, 1` bir satırdır: tek bir departman hakkındaki her şey, bir kayıt.
</details>

<details>
<summary>2. 4. Adımdan sonra neden her departmanın <code>floor</code> değeri NULL'dı?</summary>

Sütun satırlardan sonra eklendi ve veritabanına henüz kimse katları söylememişti. NULL, veritabanının "burada değer yok, bilinmiyor" deme biçimidir.
</details>

<details>
<summary>3. <code>SELECT department_name FROM departments</code> ile <code>SELECT * FROM departments WHERE floor = 2</code> arasındaki fark ne?</summary>

İlki **sütun** seçer (bütün satırlar, tek sütun). İkincisi **satır** seçer (bütün sütunlar, yalnızca 2. kattaki satırlar).
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

1. Stüdyonun 2. katta bir **QA** (test) departmanına ihtiyacı var. İki sütunu da dolduran tek bir `INSERT` ile ekle, sonra tabloya yeniden bak.
2. 2. Adımı ikinci kez çalıştır. PostgreSQL itiraz ediyor mu? Tablo şimdi nasıl görünüyor? Bu neden bir sorun?
3. Katı `'second'` olan bir departman eklemeyi dene. Hata mesajını oku. Seni şemanın hangi parçası korudu?
4. Yalnızca **1.** kattaki departmanların **adlarını** getiren tek bir sorgu yaz.

<details>
<summary>İpuçları</summary>

1. `INSERT INTO departments (department_name, floor) VALUES ('QA', 2);`
2. Kabul ediliyor. Artık iki Programming, iki Art… var ve hiçbir şey kopyaları birbirinden ayıramıyor. Bu 4. Günün konusu.
3. `INTEGER` sütun tipi metni reddeder. Şema zaten küçük bir kuraldır.
4. İki kesimi birleştir: sütunun adını `SELECT`'ten sonra, koşulu `WHERE`'den sonra yaz.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day01-your-first-table/01_create_departments.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day01-your-first-table/01_create_departments.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `08_…`'e kadar tekrarla.
</details>

---

**Sözlük:** tablo (table, relation) · satır (row, record, tuple) · sütun (column, attribute, field) · değer (value, cell) · şema (schema) · veri tipi (data type) · NULL · `CREATE TABLE` · `INSERT` · `ALTER TABLE` · `UPDATE` · `SELECT` · `WHERE`

**Sıradaki:** 2. Gün — veri tipleri ve NULL: bir sütuna ne tür değer girebilir ve "bilinmiyor" gerçekte ne demektir.
