# Ek A — Kendi bilgisayarında PostgreSQL (Docker)

> 🇬🇧 [English version](README.md)

**İsteğe bağlı.** Web sitesi PostgreSQL'i tarayıcının içinde çalıştırır ve bütün kurs için bu yeterlidir.
Kendi sunucun ileride işe yarar: 23.–24. Günlerde iki kişi aynı veride aynı anda çalışır, bunun için iki gerçek bağlantı gerekir; pgAdmin gibi araçlar da bağlanacak gerçek bir sunucuya ihtiyaç duyar.

---

## 📦 Docker nedir?

PostgreSQL'i elle kurmak, bilgisayarına programları, ayarları ve servisleri tek tek eklemek demektir. Sonradan temizce kaldırmak zordur.

**Docker** bir yazılımı bir **konteynerin** içinde çalıştırır: programın ihtiyaç duyduğu her şeyi zaten içinde taşıyan kapalı bir kutu.
Gemi konteynerlerini düşün. Gemi içinde ne olduğunu umursamaz; her konteynerin şekli aynıdır, bu yüzden hepsi aynı şekilde yüklenir, taşınır ve indirilir. İşin bitince kutuyu atarsın, bilgisayarın eskisi kadar temiz kalır.

## 🔤 Dört kelime

| Kelime | Anlamı | Bu projede |
|--------|--------|------------|
| **İmaj** (image) | Kutunun kalıbı: bir programın ve ihtiyaç duyduğu her şeyin dondurulmuş, salt okunur kopyası. | `postgres:16` — PostgreSQL 16. sürüm |
| **Konteyner** (container) | Bir imajdan yapılmış, çalışan kutu. Bir imajdan birçok konteyner başlatabilirsin. | `company-postgres` |
| **Volume** | Kutunun dışında bir depolama alanı. Konteyner silinse de volume, yani verin, kalır. | `company_pgdata` |
| **Port** | Numaralı bir kapı. `5433:5432` şu demek: bilgisayarındaki 5433 numaralı kapı kutunun içindeki 5432 numaralı kapıya açılır. | PostgreSQL içeride 5432'yi dinler; sen 5433'e bağlanırsın |

Neden 5432 değil de 5433? Bilgisayarında zaten PostgreSQL kuruluysa muhtemelen 5432'yi kullanıyordur. Dışarıda başka bir kapı kullanmak çakışmayı önler.

---

## 🧾 Projenin `docker-compose.yml` dosyası, satır satır

Konteynerleri uzun komutlarla başlatmak hataya açıktır; bu yüzden proje onları tek bir dosyada tarif eder. `docker compose` bu dosyayı okur.

```yaml
# file: ../../docker-compose.yml
services:
  db:
    image: postgres:16
    container_name: company-postgres
    environment:
      POSTGRES_USER: company_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: company_db
    ports:
      - "5433:5432"
    volumes:
      - company_pgdata:/var/lib/postgresql/data

  pgadmin:
    image: dpage/pgadmin4
    container_name: company-pgadmin
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@example.com
      PGADMIN_DEFAULT_PASSWORD: ${DB_PASSWORD}
    ports:
      - "5051:80"

volumes:
  company_pgdata:
```

- `services:` — projenin ihtiyaç duyduğu konteynerler. İki tane: `db` ve `pgadmin`.
- `image: postgres:16` — `db` kutusunu resmî PostgreSQL 16 imajından yap. Docker onu ilk seferde indirir.
- `container_name: company-postgres` — sabit, okunabilir bir ad; her `docker exec` komutunda kullanılır.
- `environment:` — kutunun içine verilen ayarlar. PostgreSQL imajı ilk açılışta bu kullanıcıyı ve bu veritabanını oluşturur.
- `${DB_PASSWORD}` — dosyada yazılı değil: Docker onu, git'e asla gönderilmeyen `.env` dosyandan okur.
- `ports: "5433:5432"` — bilgisayarının 5433 kapısı → kutunun 5432 kapısı.
- `volumes: company_pgdata:/var/lib/postgresql/data` — PostgreSQL verisini kutunun içindeki bu klasörde tutar; klasör aslında `company_pgdata` volume'üdür, bu yüzden kutu kaldırılınca veri kaybolmaz.
- `pgadmin` — **pgAdmin** ile ikinci bir kutu: PostgreSQL için bir web arayüzü, http://localhost:5051 adresinde.

---

## ▶️ Komutlar

**1. Docker Desktop'ı kur:** [docker.com](https://www.docker.com/products/docker-desktop/) adresinden indir ve başlat. Windows'ta **WSL 2** kullanır ve BIOS'ta sanallaştırmanın açık olması gerekir (genelde açıktır).

**2. `.env` dosyanı oluştur:** `docker-compose.yml`'ün yanına, `.env.example`'ı kopyalayıp bir parola seçerek:

```
DB_PASSWORD=kendi_parolan
```

**3. Kutuları başlat** (`up` = oluştur ve başlat, `-d` = arka planda, terminalimi geri ver):

```bash
docker compose up -d
```

**4. Çalıştıklarını kontrol et** (`ps` = çalışan konteynerleri listele):

```bash
docker ps
```

**5. Kutunun içinde bir SQL ekranı aç:**

```bash
docker exec -it company-postgres psql -U company_user -d company_db
```

| Parça | Anlamı |
|-------|--------|
| `docker exec` | zaten çalışan bir konteynerin içinde komut çalıştır |
| `-it` | etkileşimli, terminalli: içine yazabilirsin |
| `company-postgres` | hangi konteyner |
| `psql` | PostgreSQL'in komut satırı istemcisi |
| `-U company_user -d company_db` | bu kullanıcıyla, bu veritabanına gir |

SQL yaz, her komutu `;` ile bitir, `\q` ile çık.

**6. Bir dersin SQL dosyasını çalıştır.** Dosya senin bilgisayarında, `psql` ise kutunun içinde. Dosyanın metnini kutuya göndeririz:

```bash
docker exec -i company-postgres psql -U company_user -d company_db < days/day01-your-first-table/01_create_departments.sql
```

```powershell
Get-Content days/day01-your-first-table/01_create_departments.sql | docker exec -i company-postgres psql -U company_user -d company_db
```

Neden iki sürüm? Bash'te (Linux, macOS, Git Bash) `<` "bu dosyayı girdi olarak ver" demektir. **PowerShell `<`'yi desteklemez**; bu yüzden dosyayı `Get-Content` ile okuyup boru (`|`) ile içeri veririz. `t` olmadan sadece `-i` kullandığımıza dikkat: girdi klavyeden değil dosyadan geliyor.

**7. Kutuları durdur:**

```bash
docker compose down
```

Verin volume'de kalır ve bir sonraki `up`'tan sonra yine oradadır. Veriyi de silmek için `docker compose down -v` kullan; geri alınamaz.

---

## 🖥️ pgAdmin (isteğe bağlı)

1. http://localhost:5051 adresini aç; `admin@example.com` ve `.env` dosyandaki parolayla giriş yap.
2. *Register → Server.* Ad: herhangi bir şey. *Connection* sekmesinde:
   - Host: **`db`** — `localhost` değil! pgAdmin kendi kutusunda çalışır ve Docker'ın ağı içinde veritabanı kutusuna servis adıyla seslenilir.
   - Port: **5432** — ağın içindeki kapı, bilgisayarındaki 5433 değil.
   - Kullanıcı adı: `company_user`, parola: `.env` dosyandaki.

---

## 🧯 Sorun giderme

| Mesaj | Sebep | Çözüm |
|-------|-------|-------|
| `failed to connect to the docker API` | Docker Desktop çalışmıyor | Docker Desktop'ı başlat ve çalıştığını söyleyene kadar bekle |
| `port is already allocated` | 5433 ya da 5051 portunu başka bir şey kullanıyor | `ports:` içindeki soldaki sayıyı değiştir, ör. `"5434:5432"` |
| `Conflict. The container name "/company-postgres" is already in use` | Aynı adlı eski bir konteyner var | `docker ps -a` ile gör; eskisini sil ya da yeniden adlandır |
| `password authentication failed` | Parola, volume ilk oluşturulduktan sonra değişti | Parola yalnızca ilk açılışta ayarlanır. Eskisini kullan ya da baştan başlamak için `docker compose down -v` (veriyi siler) |
| Windows'ta Docker Desktop motoru başlatmıyor | Sanallaştırma kapalı, ör. bir oyun için `hypervisorlaunchtype` `off` yapılmış | Yönetici PowerShell'de: `bcdedit /set hypervisorlaunchtype auto`, sonra bilgisayarı yeniden başlat |
