# 28. Gün — Fonksiyonlar ve trigger'lar: bu maaşı kim değiştirdi?

> 🇬🇧 [English version](README.md)

**Bugün öğreneceklerin:** bir hesabı **fonksiyon**, bir işi **procedure** olarak saklamayı ve **trigger**'ın bir değişikliğe kendiliğinden nasıl tepki verdiğini; örneğin bir **denetim (audit)** izi tutmak için.

**Bugünkü kod:** altı adım ve bilerek yaşanan iki hata.

---

## 🔁 7., 22. ve 27. Günleri hatırla

- 7. Gün: kısıt, veritabanının herkese uyguladığı bir kuraldır.
- 22. Gün: bir transaction'daki komutlar birlikte başarılı olur ya da birlikte düşer.
- 27. Gün: maaşı kimin değiştirebileceğine yetkiler karar verir.

---

## 📖 Hikâye

> **Ingrid:** Kenji'nin maaşı dosyamdaki sayı değil. Kim değiştirdi?
>
> **Marek:** Ben değil. Herhâlde ben değil.
>
> **Priya:** Tablo maaşın ne olduğunu biliyor. Ne olduğunu **önceden** hatırlamıyor.
>
> **Emre:** O zaman veritabanı bunu kendisi not etsin. İnsan unutur, kural unutmaz.

---

## 🧠 Verinin yanında yaşayan kod

![Bir güncelleme, denetim satırı yazan trigger'ı tetikler](trigger.tr.svg)

**Fonksiyon** argüman alır ve bir değer döndürür; sorgu onu değerin sığdığı her yerde kullanabilir. **Procedure** `CALL` ile çağırdığın bir iştir. İkisi de veritabanının **içinde** saklanır.

**Trigger**, kimsenin çağırmadığı bir fonksiyondur: bir satır eklendiğinde, güncellendiğinde ya da silindiğinde veritabanı onu çalıştırır. İçinde `OLD` satırın değişiklikten önceki, `NEW` sonraki hâlidir.

---

## 🛠️ Adımlar

### 1. Adım — SQL fonksiyonu

```sql
-- file: 01_sql_function.sql
-- Day 28 / step 1: give a calculation a name
CREATE FUNCTION yearly_salary(monthly numeric)
RETURNS numeric
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT monthly * 12
$$;

SELECT full_name, salary, yearly_salary(salary) AS per_year
FROM employees
WHERE employee_id BETWEEN 1 AND 6
ORDER BY employee_id;
```

- Gövde `$$` işaretleri arasındadır, içindeki tırnaklarla uğraşmazsın. `IMMUTABLE`, aynı girdinin hep aynı çıktıyı vereceğine söz verir.
- `NULL` girer, `NULL` çıkar: kurucuların kayıtlı maaşı yok.

### 2. Adım — PL/pgSQL fonksiyonu

```sql
-- file: 02_plpgsql_function.sql
-- Day 28 / step 2: PL/pgSQL adds variables, IF and errors
CREATE FUNCTION salary_band(monthly numeric)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
    IF monthly IS NULL THEN
        RETURN 'not recorded';
    ELSIF monthly < 2500 THEN
        RETURN 'starter';
    ELSIF monthly < 4000 THEN
        RETURN 'middle';
    END IF;
    RETURN 'senior';
END
$$;

SELECT salary_band(salary) AS band, count(*) AS people
FROM employees
GROUP BY salary_band(salary)
ORDER BY band;
```

- **PL/pgSQL**, PostgreSQL'in kendi dilidir: SQL'e değişken, `IF`, döngü ve hata ekler.

### 3. Adım — kurallı bir procedure

```sql
-- file: 03_procedure.sql
-- Day 28 / step 3: a procedure does something, with the rules built in
CREATE PROCEDURE give_raise(p_employee_id integer, p_percent numeric)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_percent IS NULL OR p_percent <= 0 OR p_percent > 30 THEN
        RAISE EXCEPTION 'raise must be between 0 and 30 percent, got %', p_percent;
    END IF;

    UPDATE employees
    SET salary = round(salary * (1 + p_percent / 100), 2)
    WHERE employee_id = p_employee_id AND salary IS NOT NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'no employee % with a recorded salary', p_employee_id;
    END IF;
END
$$;

CALL give_raise(4, 5);

SELECT full_name, salary FROM employees WHERE employee_id = 4;
```

- `give_raise` saçma bir yüzdeyi ve maaşı olmayan bir çalışanı reddeder. Onu kullanan her program aynı kuralları alır.
- `IS NULL` bilerek orada: `NULL <= 0` doğru değil, bilinmiyor olur (2. Gün). O olmasa `CALL give_raise(4, NULL)` maaşı NULL yapardı.
- `RAISE EXCEPTION` bütün komutu, onunla birlikte transaction'ı durdurur.

### 4. Adım — notların yeri

```sql
-- file: 04_audit_table.sql
-- Day 28 / step 4: a place to write down every salary change
CREATE TABLE salary_audit (
    audit_id    integer       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    employee_id integer       NOT NULL REFERENCES employees (employee_id),
    old_salary  numeric(10,2),
    new_salary  numeric(10,2),
    changed_by  text          NOT NULL DEFAULT current_user,
    changed_at  timestamptz   NOT NULL DEFAULT now()
);
```

- **Denetim tablosu** yalnızca büyür: kim, ne zaman, neydi, ne oldu.

### 5. Adım — trigger

```sql
-- file: 05_trigger.sql
-- Day 28 / step 5: the database writes the note itself, whoever changes the salary
CREATE FUNCTION log_salary_change()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO salary_audit (employee_id, old_salary, new_salary)
    VALUES (OLD.employee_id, OLD.salary, NEW.salary);
    RETURN NEW;
END
$$;

CREATE TRIGGER salary_change_log
AFTER UPDATE OF salary ON employees
FOR EACH ROW
WHEN (OLD.salary IS DISTINCT FROM NEW.salary)
EXECUTE FUNCTION log_salary_change();
```

- `AFTER UPDATE OF salary` … `FOR EACH ROW` değişen her satır için bir kez çalışır; `WHEN` maaşı aynı kalan satırları atlar.
- Not, değişiklikle **aynı transaction** içinde yazılır. Değişiklik geri alınırsa not da geri alınır.

### 6. Adım — dene

```sql
-- file: 06_who_changed_it.sql
-- Day 28 / step 6: three changes, three notes: nobody had to remember
CALL give_raise(7, 10);

UPDATE employees SET salary = salary + 100 WHERE employee_id IN (13, 14);

-- the same value again is not a change, so nothing is written
UPDATE employees SET salary = salary WHERE employee_id = 8;

SELECT a.audit_id, e.full_name, a.old_salary, a.new_salary
FROM salary_audit AS a
JOIN employees AS e ON e.employee_id = a.employee_id
ORDER BY a.audit_id;
```

- Kenji'nin 3. adımdaki zammı listede **yok**: trigger daha kurulmamıştı. Denetim, kurduğun gün başlar.
- `changed_by` ve `changed_at` sütunları da doludur; kendi kullanıcını ve saati görmek için onları da seç.
- Gerçek bir sistem denetim tablosunun elle değiştirilmesini de engeller: onda kimseye `UPDATE` ve `DELETE` verme (27. Gün).

---

## 🚫 Bilerek hata veren iki komut

Fazla büyük bir zam:

```sql
CALL give_raise(4, 90);
```

- *raise must be between 0 and 30 percent, got 90*. Bu `RAISE EXCEPTION` ile bizim yazdığımız mesaj.

Fonksiyon gibi kullanılan bir procedure:

```sql
SELECT give_raise(4, 5);
```

- *give_raise(integer, integer) is a procedure*. İpucu söylüyor: `CALL` kullan.

---

## 🔍 Bir şey eksik — bilerek

Şimdi oyunun her oyuncunun kayıt dosyasını saklaması gerekiyor. Her sürüm ona yeni şeyler ekliyor: anahtarlar, uçurtmalar, ayarlar. Her biri için sütun eklemek bitmez. Bu **29. Gün**: JSONB.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Burada procedure ile fonksiyonun farkı nedir?</summary>

Fonksiyon bir sorgunun kullandığı bir değer döndürür. Procedure çağırdığın bir iştir.
</details>

<details>
<summary>2. Her programdan denetim satırı yazmasını istemek yerine trigger neden daha iyidir?</summary>

Kural verinin yanında durur; bir betik de, bir uygulama da, klavye başındaki bir insan da kaydedilir.
</details>

<details>
<summary>3. <code>UPDATE</code> trigger'ında <code>OLD</code> ve <code>NEW</code> nedir?</summary>

`OLD` satırın önceki hâli, `NEW` sonraki hâlidir.
</details>

<details>
<summary>4. Trigger'lara çok mantık koymanın riski nedir?</summary>

Basit bir `UPDATE` o zaman şaşırtıcı şeyler yapabilir ve görünür bir neden olmadan yavaşlayabilir. Trigger'ları küçük tut.
</details>

</div>

---

## 🧩 Meydan okuma (isteğe bağlı, kod sevenlere)

> **Ingrid:** Kimsenin maaşı yanlışlıkla düşmesin. Benim elimden bile.

Önce bütün adımları çalıştır, sonra:

1. O departmandaki kişi sayısını döndüren `headcount(department_name text)` fonksiyonunu yaz.
2. `employees` üzerinde `salary` güncellenmeden **önce** çalışan `no_pay_cut` trigger'ını oluştur.
3. Fonksiyonu daha düşük maaşı `RAISE EXCEPTION` ile reddetmeli. Dene ve zammın hâlâ çalıştığını kontrol et.

<details>
<summary>İpuçları</summary>

1. `LANGUAGE sql`, `RETURNS bigint`, bir join ve `count(*)`.
2. `CREATE TRIGGER no_pay_cut BEFORE UPDATE OF salary ON employees FOR EACH ROW EXECUTE FUNCTION …;`
3. `IF NEW.salary < OLD.salary THEN RAISE EXCEPTION '…'; END IF; RETURN NEW;`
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
docker exec -i company-postgres psql -U company_user -d company_db < days/day28-functions-and-triggers/01_sql_function.sql
```

PowerShell (`<` yoktur, dosya boruyla verilir):

```powershell
Get-Content days/day28-functions-and-triggers/01_sql_function.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

`06_…` dosyasına kadar diğerleri için tekrarla. (Önce 1-27. günleri çalıştır.)
</details>

---

**Sözlük:** fonksiyon · procedure · `CALL` · PL/pgSQL · hata fırlatma · trigger · `OLD` / `NEW` · denetim izi

**Sıradaki:** 29. Gün — JSONB, NoSQL ve CAP: kayıt dosyaları ve skor tablosu.
