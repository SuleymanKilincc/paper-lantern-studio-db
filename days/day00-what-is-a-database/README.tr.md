# 0. Gün — Veritabanı nedir?

> 🇬🇧 [English version](README.md)

**Bugün:** kod yok. Bir şey kurmadan önce nereye gittiğimize ve bu yolculuğun neden buna değdiğine bakıyoruz.

---

## 📖 Her şey bir fikirle başlar

> **Marek:** Gerçekten yapıyoruz: kendi stüdyomuz. Küçük, sıcak oyunlar.
>
> **Hana:** Çalışanlar, çizimler, para, oyuncular… Hepsini nasıl takip edeceğiz?
>
> **Emre:** Bir veritabanıyla. İlk günden düzgün öğrenirsek bizimle birlikte büyür.

Bu üçü Paper Lantern Studio'nun kurucuları: **Emre** (programcı), **Marek** (oyun tasarımcısı) ve **Hana** (sanatçı). Onlarla ve işe alacakları herkesle her derste karşılaşacaksın.

---

## 🏮 Bu kurs nedir?

30 gün boyunca **Paper Lantern Studio**'nun veritabanını büyüteceksin: 1. Günde kurulan ve sonunda milyonlarca kişinin oynadığı bir oyun çıkaran küçük bir oyun stüdyosu.
Stüdyodaki her yeni ihtiyaç yeni bir veritabanı fikri getirir: işe alımlar ilişkileri, dağınık bir Excel dosyası normalizasyonu, aynı bütçeye dokunan iki muhasebeci transaction'ları, oyunun çıkışı indeksleri.

Dünyada en çok kullanılan veritabanlarından biri olan **PostgreSQL**'i öğreneceksin. Daha önemlisi **veritabanlarının neden böyle tasarlandığını** öğreneceksin: bu tablo neden ikiye bölündü, bu kural hangi hatayı önlüyor, bu indeksin bedeli ne.

Her gün aynı ritimle ilerler:

| Adım | Ne olur |
|------|---------|
| 📖 Hikâye | Stüdyoda bir şey olur |
| 🧠 Fikir | Onu çözen kavram, gündelik bir benzetmeyle |
| 🛠️ SQL | Fikrin gerektirdiği kadar kod; bu sayfada çalıştırırsın |
| 💭 Neden? | İki üç kısa soru; her birine bir cümleyle cevap ver |
| 🧩 Meydan okuma | Kod yazmak isteyenler için isteğe bağlı pratik |

---

## 🎯 30 gün sonra nerede olacaksın

Şunları yapabileceksin:

- bir işin tarifini **tablolara** çevirip **ER diyagramını** çizmek,
- kötü tasarlanmış bir tabloyu fark edip **normalize** etmek,
- **JOIN, GROUP BY, alt sorgu, CTE ve window** fonksiyonlarıyla sorgu okumak ve yazmak,
- **transaction ve kilitlerin** paranın kaybolmasını nasıl önlediğini anlatmak,
- yavaş bir sorguyu **EXPLAIN** ile bulup doğru **indeksle** hızlandırmak,
- veriyi **kısıtlar, view'lar, roller ve trigger'larla** korumak,
- **ilişkisel** bir veritabanı ile bir **NoSQL** deposu arasında bilinçli seçim yapmak.

Bu kabaca bir üniversite veritabanı dersi artı junior backend mülakatında beklenen seviyedir.

---

## 🧠 Veri, enformasyon, bilgi, bilgelik

`42` sayısı tek başına hiçbir şey ifade etmez. Bir yaş mı? Bir fiyat mı? Bir seviye mi?

<div data-widget="dikw">

| Basamak | Stüdyodan örnek | Ne eklendi |
|---------|-----------------|------------|
| **Veri** (data) | `42` · `Ayşe` · `2026-11-02` | ham gerçekler |
| **Enformasyon** (information) | *Ayşe 2 Kasım'da 42. seviyeye ulaştı.* | bağlam: her değerin ne anlama geldiği |
| **Bilgi** (knowledge) | *Oyuncuların çoğu 40. seviye civarında oyunu bırakıyor.* | birçok enformasyondan çıkan örüntü |
| **Bilgelik** (wisdom) | *40. seviyeyi biraz kolaylaştıralım.* | bilgiye dayanan bir karar |

</div>

Veritabanının işi ilk basamağı iyi yapmaktır: her veriyi **anlamıyla birlikte** (hangi oyuncu, hangi seviye, hangi tarih) saklamak ki her zaman enformasyona dönüşebilsin.
Üst basamaklar (raporlar, istatistikler, kararlar) bunun üzerine kurulur ve ancak altlarındaki veri kadar iyi olabilirler.

---

## 🤔 İnsanlar neden veritabanına ihtiyaç duyar?

Defter ya da Excel tek kişi ve kısa bir liste için yeterlidir. Sorunlar, veri büyüyünce ve çok kişi aynı anda kullanınca başlar:

| Sorun | Defter / Excel | Veritabanı |
|-------|----------------|------------|
| İki kişi aynı şeyi aynı anda düzenler | Son kaydeden kazanır, birinin emeği kaybolur | Değişiklikler güvenle sıraya konur |
| Hatalı veri (tarih yerine "gelecek salı" yazmak) | Sessizce kabul edilir | Tanımladığın kurallarla reddedilir |
| Aynı bilgi birçok yerde yazılı | Kopyalar zamanla birbirinden ayrışır | Bir kez saklanır, her yerden ona başvurulur |
| Milyonlarca satır | Yavaşlar ya da çöker | Bunun için tasarlanmıştır, hızlı arar |
| Maaşları kim görebilir? | Ya bütün dosya ya hiç | Ayrıntılı yetkiler |
| Kaydederken bilgisayar kapanır | Dosya bozulabilir | Değişiklik ya tamamen olur ya hiç olmaz, kurtarılabilir |

Bu tablonun her satırı kursun ilerleyen bir dersi.

<div data-widget="excel-vs-db">

**Web sitesinde dene:** Emre ve Marek aynı Excel hücresine birer programcı ekliyor. Excel'de son kaydeden diğerinin üstüne yazar, yani bir işe alım kaybolur. Veritabanında iki işe alım da korunur.

</div>

**Sürekli kullanacağımız üç kelime:**

- **Veritabanı** (database): birbiriyle ilişkili verilerin bulunabilecek, değiştirilebilecek ve güvenle paylaşılabilecek şekilde düzenli saklandığı topluluk.
- **VTYS** — Veritabanı Yönetim Sistemi (DBMS): veritabanını tutan ve onunla ilgili soruları cevaplayan yazılım. Bizimki **PostgreSQL**. Bir kütüphaneci düşün: depoya kendin girmezsin, kütüphaneciye sorarsın; o rafları düzenli tutar ve iki kişinin aynı kitabı almasını engeller.
- **SQL** (Structured Query Language): kütüphaneciye soru sorduğumuz dil.

---

## 🌍 Veritabanları nerelerde kullanılır?

Bir şeyin **doğru hatırlanması** gereken hemen her yerde:

<div data-widget="sectors">

- **Bankalar:** her hesap ve her para transferi. Tek bir satırın kaybolması bile kabul edilemez.
- **Hastaneler:** hastalar, randevular, reçeteler.
- **Online mağazalar:** ürünler, stok, siparişler, ödemeler.
- **Telefonun:** rehberin ve mesajların telefonun içindeki küçük bir veritabanında durur.

</div>

**Bir oyun şirketinde** genelde tek bir veritabanı değil, her biri kendi işine göre seçilmiş birkaç sistem olur (genel sektör pratiği):

| Stüdyonun bölümü | Ne saklanır | Tipik sistem türü | Bu kursta |
|------------------|-------------|-------------------|-----------|
| İnsanlar ve para | çalışanlar, departmanlar, maaşlar, bütçeler | ilişkisel veritabanı | 1.–2. hafta |
| Üretim | projeler, görevler, hata kayıtları | ilişkisel veritabanı | 2.–3. hafta |
| Oyuncular ve mağaza | hesaplar, satın almalar | ilişkisel veritabanı — para söz konusuysa sıkı garantiler şart | 4. hafta |
| Telemetri | her maç, tık ve çökme; günde milyonlarca | çok büyük hacim için yapılmış analitik sistemler | 4. hafta |
| Kayıt dosyaları, skor tabloları, önbellek | esnek dokümanlar, hızlı sayaçlar | doküman ve anahtar-değer depoları | 4. hafta |

---

## 📜 Çok kısa bir tarihçe

Her veritabanı türü, bir öncekinin sorunlarını çözmek için icat edildi:

<div data-widget="timeline">

1. **Dosyalar (1950'ler–60'lar).** Her program kendi dosyalarını kendi biçiminde tutuyordu. Veri paylaşmak kopyalamak demekti ve kopyalar birbirinden ayrışıyordu.
2. **Hiyerarşik ve ağ veritabanları (1960'lar–70'ler).** Veri paylaşılıyordu ama sabit ağaçlar ya da işaretçi ağları olarak saklanıyordu. Yeni bir soru sormak için verinin içindeki yolu tam olarak bilmen ve programlaman gerekiyordu.
3. **İlişkisel veritabanları (1970 →).** IBM'den Edgar F. Codd, her şeyi basit **tablolarda** saklamayı ve soruları *nasıl* bulunacağını değil *ne* istediğini söyleyerek sormayı önerdi. SQL bu fikirden doğdu; 1986'da bir üniversite araştırma projesi olarak başlayan PostgreSQL de öyle. Bugün iş dünyasındaki verinin çoğu hâlâ ilişkisel veritabanlarında duruyor.
4. **NoSQL (2000'ler →).** Çok büyük trafiği olan web şirketleri, ölçek ve esneklik için ilişkisel garantilerin bir kısmından vazgeçti: doküman depoları, anahtar-değer depoları ve daha fazlası. Bugün çoğu şirket ikisini de, her birini uygun olduğu yerde kullanıyor.

</div>

---

## 🗺️ Harita

<div data-widget="course-map">

| Hafta | Tema | Stüdyoda |
|------:|------|----------|
| 0 | Büyük resim | Stüdyo henüz bir fikir |
| 1 | Temeller | Kuruluş, departmanlar, ilk çalışanlar |
| 2 | Tasarım | İlk oyunlar; temizlenmesi gereken dağınık bir Excel dosyası |
| 3 | Soru sormak | Yöneticiler, raporlar, CEO'dan stajyerlere bir hiyerarşi |
| 4 | Gerçek dünya | Bütçeler ve para, oyunun çıkışı, milyonlarca oyuncu, veritabanının yeni sunucuya taşınması |

</div>

Her hafta bir 🔥 **stüdyo kriziyle** biter: o haftanın her şeyini kullanan daha büyük bir meydan okuma.
Planın tamamı [yol haritasında](../../ROADMAP.md) (İngilizce).

---

## 🧭 Nasıl çalışılır?

- **Her şey tarayıcında çalışır.** Web sitesinde her SQL bloğunun bir **Çalıştır** düğmesi vardır ve sayfanın içindeki gerçek bir PostgreSQL ile konuşur. Hiçbir şey kurmana gerek yok.
- **Adımları sırayla çalıştır.** Her adım bir öncekinin üzerine kurulur. Kaybolursan **Sıfırla** veritabanını günün başına döndürür.
- **"Neden?" sorularını cevabına bakmadan önce cevapla.** Bir cümle yeter. Öğrenme tam burada olur.
- **Hatalar hoş karşılanır.** Bir şeyleri bilerek boz ve mesajı oku; PostgreSQL genelde neyin yanlış gittiğini tam olarak söyler.
- **Kendi sunucun isteğe bağlı.** PostgreSQL'i kendi bilgisayarında çalıştırmak istersen [Ek A](../../appendix/a-docker/README.tr.md) Docker'ı adım adım anlatır.

---

## 💭 Düşün

<div data-widget="quiz">

<details>
<summary>1. Excel'deki bir hücrede <code>2026-11-02</code> yazıyor. Bu veri mi, enformasyon mu? Onu enformasyona ne çevirir?</summary>

Tek başına veridir. Bağlamla enformasyona dönüşür: tarihin *kime* ait olduğu ve o gün *ne* olduğu — "Ayşe 2026-11-02'de 42. seviyeye ulaştı".
</details>

<details>
<summary>2. Excel'in altı sorunundan hangisi milyon oyunculu bir oyun stüdyosunu en çok yakar? Neden?</summary>

Tek bir doğru cevap yok. İyi adaylar: aynı satın almayı aynı anda değiştiren iki kişi (ya da iki sunucu) veya bir ödemenin ortasında çökme. İkisi de gerçek para kaybettirir; 4. haftanın transaction'larla ilgili olmasının sebebi de bu.
</details>

</div>

---

**Sıradaki:** 1. Gün — ilk tablon. Kurucular departmanları beyaz tahtaya yazıyor, biz de tahtayı bir tabloya çeviriyoruz.
