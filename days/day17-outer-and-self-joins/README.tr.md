# 17. Gün — Dış birleştirmeler ve self join: yöneticim kim?

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** **eşi olmayan** satırları tutmayı (`LEFT`, `RIGHT` ve `FULL JOIN`), dış birleştirmede `ON` ile `WHERE`'in neden farklı olduğunu ve bir tablonun **kendisiyle** nasıl birleştirildiğini.

**Bugünkü kod:** beş adım ve bilerek yaşanan üç hata.

---

## 🔁 2., 5. ve 16. Günleri hatırla

- 2. Gün: **NULL** "bilinmiyor" ya da "burada bir şey yok" demektir; `IS NULL` ile sınanır.
- 5. Gün: **yabancı anahtar** bir tablodaki bir satırı gösterir.
- 16. Gün: iç birleştirme yalnızca tam eşleşmeleri tutar. Oyunu olmayan sekiz kişi kayboldu.

---

## 📖 Hikâye

Stüdyo artık üç kurucunun herkesle tek tek konuşamayacağı kadar büyüdü.

> **Ingrid:** İzin talepleri, bütçeler, imzalar: birinin onaylaması gerekiyor. Herkesin bir yöneticisi olmalı.
>
> **Emre:** Düzgün yapalım. Stüdyoyu ben yöneteyim, diğer herkesin bir yöneticisi olsun.
>
> **Marek:** O zaman `managers` diye yeni bir tablo açıp isimleri yeniden yazarız!
>
> **Hana:** Ama yönetici de bizden biri. Priya zaten `employees` tablosunda. Priya'yı neden iki kez yazalım?
>
> **Emre:** Yazmayacağız. `employees`'teki bir sütun **aynı tablonun** başka bir satırını gösterebilir.
>
> **Priya:** Peki. O zaman bana *herkesin* listesini göster, yöneticileriyle. Geçen sefer birleştirmeniz sekiz kişiyi kaybetti.

---

## 🧠 Hangi satırlar kalır?

![INNER, LEFT, RIGHT ve FULL birleştirmelerin tuttuğu satırlar](join-kinds.tr.svg)

**Dış birleştirme** iç birleştirme gibi başlar. Sonra eşi bulunmayan satırları geri ekler ve eksik sütunları **NULL** ile doldurur.

---

## 🛠️ Adımlar

### 1. Adım — geri dönüp işaret eden bir sütun

```sql
-- file: 01_add_managers.sql
-- Day 17 / step 1: the studio grows managers. A manager is also an employee, so the column points back at employees.
ALTER TABLE employees
    ADD COLUMN manager_id INTEGER REFERENCES employees (employee_id)
    CONSTRAINT not_own_manager CHECK (manager_id <> employee_id);

-- Emre leads the studio, so his manager_id stays NULL
UPDATE employees SET manager_id = 1
WHERE full_name IN ('Marek Nowak', 'Hana Kim', 'Ingrid Johansson', 'Amara Okafor');

UPDATE employees SET manager_id = 1
WHERE full_name IN ('Kenji Watanabe', 'Mateus Silva', 'Mina Park', 'Priya Raman');

UPDATE employees SET manager_id = 2 WHERE full_name = 'Lucas Moreau';
UPDATE employees SET manager_id = 3 WHERE full_name IN ('Sofia Herrera', 'Deniz Yilmaz');
UPDATE employees SET manager_id = 7 WHERE full_name IN ('Tomas Novak', 'Chloe Martin', 'Yuki Tanaka');

SELECT employee_id, full_name, manager_id FROM employees ORDER BY employee_id;
```

- `manager_id`, `employees.employee_id`'yi gösterir: yabancı anahtar **kendi** tablosunu gösterebilir.
- Stüdyoyu Emre yönetiyor; Emre'nin `manager_id`'si **NULL** kalır: üstünde kimse yok.
- `CHECK`, kendi yöneticisi olan bir kişiyi reddeder. Daha uzun bir döngüyü (A, B'yi; B, A'yı yönetir) yakalayamaz; bunun için tetikleyici gerekir (28. Gün).

### 2. Adım — `LEFT JOIN`

```sql
-- file: 02_left_join.sql
-- Day 17 / step 2: LEFT JOIN keeps every row of the left table, with or without a partner

-- everybody, with their game if they have one (NULL where there is none)
SELECT e.full_name, g.title, a.hours_per_week
FROM employees AS e
LEFT JOIN assignments AS a ON a.employee_id = e.employee_id
LEFT JOIN games       AS g ON g.game_id     = a.game_id
ORDER BY e.full_name, g.title;

-- "who works on no game?": keep the rows where the partner is missing
SELECT e.full_name
FROM employees AS e
LEFT JOIN assignments AS a ON a.employee_id = e.employee_id
WHERE a.employee_id IS NULL
ORDER BY e.full_name;
```

- **Sol**, `JOIN`'den önce yazılan tablodur. Satırlarının hepsi kalır: 15 kişinin tamamı görünür. 17 satır çıkar, çünkü Hana ve Marek iki oyunda çalışıyor.
- `WHERE a.employee_id IS NULL` yalnızca hiç eşleşmemiş satırları tutar: oyunu olmayan **8** kişi. Bu kalıba **anti-join** denir.
- NULL sınamasını, gerçek bir eşleşmede asla NULL olamayacak bir sütunda (anahtar gibi) yap.

### 3. Adım — `ON` mu `WHERE` mi?

```sql
-- file: 03_on_or_where.sql
-- Day 17 / step 3: in an outer join, ON and WHERE are not the same

-- condition in ON: every person stays; only Paper Kites rows can attach (15 people)
SELECT e.full_name, a.hours_per_week AS kites_hours
FROM employees AS e
LEFT JOIN assignments AS a ON a.employee_id = e.employee_id AND a.game_id = 2
ORDER BY e.full_name;

-- same condition in WHERE: it runs after the join and throws the NULL rows away (4 people)
SELECT e.full_name, a.hours_per_week AS kites_hours
FROM employees AS e
LEFT JOIN assignments AS a ON a.employee_id = e.employee_id
WHERE a.game_id = 2
ORDER BY e.full_name;
```

- `ON`, **hangi satırların bağlanabileceğine** karar verir. Eşi olmayan kişi NULL ile kalır.
- `WHERE`, birleştirmeden **sonra** çalışır. `a.game_id = 2` NULL için doğru değildir, o satırlar atılır: dış birleştirme sessizce iç birleştirmeye döner.
- Tek bir koşulun yerini değiştirmek: 15 satıra karşı 4 satır.

### 4. Adım — `RIGHT` ve `FULL`

```sql
-- file: 04_right_and_full.sql
-- Day 17 / step 4: RIGHT JOIN and FULL JOIN

-- RIGHT JOIN keeps every row of the right table (it is a LEFT JOIN read backwards)
SELECT d.department_name, e.full_name
FROM employees AS e
RIGHT JOIN departments AS d ON d.department_id = e.department_id
WHERE e.employee_id IS NULL;

-- FULL JOIN keeps both sides: spaces nobody uses AND people without a space
SELECT p.space_code, e.full_name
FROM parking_spaces AS p
FULL JOIN employees AS e ON e.employee_id = p.employee_id
ORDER BY p.space_code, e.full_name;
```

- `RIGHT JOIN`, `JOIN`'den sonraki tablonun her satırını tutar. Hiç çalışanı olmayan Marketing departmanını bulur. Çoğu kişi okuması kolay olsun diye tabloların yerini değiştirip `LEFT JOIN` yazar.
- `FULL JOIN` iki tarafı da tutar: boş park yeri `P3` **ve** park yeri olmayan on üç kişi.

### 5. Adım — self join

```sql
-- file: 05_self_join.sql
-- Day 17 / step 5: a self join reads one table twice, under two names (e = employee, m = manager)

-- "who is my manager?" The inner join drops the person without a manager
SELECT e.full_name AS employee, m.full_name AS manager
FROM employees AS e
JOIN employees AS m ON m.employee_id = e.manager_id
ORDER BY m.full_name, e.full_name;

-- the left join keeps Emre too
SELECT e.full_name AS employee, COALESCE(m.full_name, '(nobody)') AS manager
FROM employees AS e
LEFT JOIN employees AS m ON m.employee_id = e.manager_id
ORDER BY e.employee_id;

-- who leads nobody? join the other way round and keep the unmatched rows
SELECT m.full_name AS leads_nobody
FROM employees AS m
LEFT JOIN employees AS e ON e.manager_id = m.employee_id
WHERE e.employee_id IS NULL
ORDER BY m.full_name;
```

- Aynı tablo iki kez yazılır. **Takma adlar** iki rol yaratır: `e` çalışan, `m` yönetici.
- İç birleştirme 14 satır verir: Emre'nin yöneticisi yok, bu yüzden Emre listede yok. Sol birleştirme 15'ini de verir; `COALESCE` NULL'ın yerine bir sözcük koyar.
- Birleştirmeyi ters çevirmek "kim kimseyi yönetmiyor?" sorusunu cevaplar.

---

## 🚫 Başarısız olan üç komut *(bilerek)*

Var olmayan bir yönetici:

```sql
UPDATE employees SET manager_id = 999 WHERE full_name = 'Lucas Moreau';
```

- Yabancı anahtar tek tablo içinde de çalışır.

Kendi kendisinin yöneticisi olan biri:

```sql
UPDATE employees SET manager_id = employee_id WHERE full_name = 'Marek Nowak';
```

- 1. Adımdaki `CHECK` kısıtı reddeder.

Takma adsız bir self join:

```sql
SELECT *
FROM employees
JOIN employees ON employees.manager_id = employees.employee_id;
```

- PostgreSQL iki kopyayı ayırt edemez: *table name "employees" specified more than once*. Her kopyanın kendi adı olmalı.

---

## 🔍 Bir şey eksik — bilerek

Hana listeye bakıp soruyor: "Emre **kaç** kişiyi yönetiyor? Her departman kaç kişilik ve ayda ne kadara mal oluyor?" Satırları listeleyebiliyoruz ama henüz **sayıp toplayamıyoruz**. **18. Gün**: `GROUP BY`, `HAVING` ve toplama fonksiyonları.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. 15 kişi olduğu halde <code>employees LEFT JOIN assignments</code> 17 satır döndürüyor. Neden?</summary>

Herkes en az bir kez görünür. Hana ve Marek ikişer atamayla eşleşir: 15 + 2 = 17.
</details>

<details>
<summary>2. <code>LEFT JOIN</code> yazıp ardından <code>WHERE a.game_id = 2</code> dersen oyunu olmayanlara ne olur?</summary>

Kaybolurlar. <code>game_id</code> değerleri NULL'dır ve NULL = 2 doğru değildir. Tutmak için koşulu <code>ON</code>'a koy.
</details>

<details>
<summary>3. Self join neden iki takma ad ister?</summary>

Tek tablo iki rol oynar. İki ad olmazsa veritabanı bir sütunun hangi kopyaya ait olduğunu bilemez.
</details>

<details>
<summary>4. Emre neden iç self join'de yok?</summary>

Emre'nin <code>manager_id</code> değeri NULL'dır ve NULL hiçbir <code>employee_id</code>'ye eşit olmaz. Sol birleştirme satırı tutar.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod yazmak isteyenler için)

> **Ingrid:** Onaylar için tek bir sayfa istiyorum: herkes, onun için kimin imza attığı ve departmanı. En tepedeki kişi dahil herkes.

Önce bütün adımları çalıştır, sonra:

1. `person`, `manager` ve `department` sütunlarıyla bir `org_chart` tablosu oluştur.
2. İçinde **her** çalışan olmalı.
3. Yöneticisi olmayan için `(nobody)` yaz.

<details>
<summary>İpuçları</summary>

1. `employees`'i kendisiyle ve `departments` ile birleştir.
2. Hangi birleştirmenin `LEFT JOIN` olması gerektiğini düşün.
3. `COALESCE(m.full_name, '(nobody)') AS manager`.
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day17-outer-and-self-joins/01_add_managers.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day17-outer-and-self-joins/01_add_managers.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Aynısını `02_…`'den `05_…`'e kadar tekrar et. (Önce 1'den 16'ya kadar olan günleri çalıştır.)
</details>

---

**Sözlük:** dış birleştirme · `LEFT JOIN` · `RIGHT JOIN` · `FULL JOIN` · anti-join · self join · `ON` ile `WHERE` farkı

**Sıradaki:** 18. Gün — saymak ve toplamak: `GROUP BY` ve `HAVING`.
