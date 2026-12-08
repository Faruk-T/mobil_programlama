# 16ms · State Kurtarma Operasyonu

**Mobil Programlama · Hafta 10 — Durum Yönetimi I: Ekran neden güncellenmiyor? (`setState`’ten `Provider`’a, adım adım)**

- **Canlı Yayın (GitHub Pages):** `https://faruk-t.github.io/mobil_programlama/`
- **GitHub Deposu:** `https://github.com/Faruk-T/mobil_programlama`
- **Hazırlayan Ekip:** Yaşar Can Sandallı · Tamer Çelik · Faruk Tazeoğlu · Muayad Jumaah

---

## Genel Bakış

**16ms · State Kurtarma Operasyonu**, sınıftaki 30 öğrencinin kendi cep telefonlarından (`iOS Safari` / `Android Chrome`) kurulum yapmadan QR kod okutarak katıldığı, **sıfır veritabanlı (`Zero-DB`)** gerçek zamanlı bir Flutter Durum Yönetimi Simülasyonu ve Canlı Hata Avı Arenasıdır.

Sunum boyunca **"Notlarım"** uygulamasındaki meşhur **"Kırtasiye Nerede?"** vakasını adım adım çözer:
1. Başlangıçta listede **Market** (*"Süt, ekmek, yumurta"*), **Ödev** (*"Flutter haftalık görev"*) ve **Toplantı** (*"Perşembe 14.00"*) notları bulunur.
2. Ekleme ekranından kaydedilen **Kırtasiye** (*"Defter, kalem"*) notunun neden ekrana yansımadığı ve **48 ms (21 FPS)** çizim darboğazının **9 ms (60 FPS)** seviyesine nasıl indirildiği 4 tur / 8 görevde canlı olarak deneyimlenir.

---

## Veritabanısız (Zero-DB) Mimari

- **Tek URL · Otomatik Mod Seçimi (`base: './'`):**
  - Parametresiz açılış (`/mobil_programlama/`): **Tahta / Projeksiyon Ekranı (`Host Mode`)**
  - QR kod ile açılış (`?room=K7M2&b=0`): **Öğrenci Mobil Kumandası (`Player Mode`)**
- **4 Yedekli `MQTT-over-WSS` Gerçek Zamanlı Katman:**
  - `0`: `wss://broker.emqx.io:8084/mqtt`
  - `1`: `wss://broker.hivemq.com:8884/mqtt`
  - `2`: `wss://mqtt.eclipseprojects.io:443/mqtt` *(Port 443 kampüs güvenlik duvarı uyumlu)*
  - `3`: `wss://test.mosquitto.org:8081/mqtt`
  - Host açılışta en düşük gecikmeli WSS sunucusunu otomatik seçer; `retain: true` durum yayını ve `200ms` throttle mekanizmasıyla 30 öğrenci aynı anda cevap verdiğinde sıfır takılma sağlar.
- **`RAM + localStorage` Kurtarma & `+30 Bot` Simülatörü:**
  - Hem tahta hem öğrenci telefonları oturum durumunu `localStorage` üzerinde yedekler; sayfa yenilense dahi puanlar, seriler ve eklenen notlar kaybolmaz.
  - Sağ alttaki **`Bot Ekle (+30 Bot)`** düğmesiyle internet bağlantısı olmasa bile 30 kişilik tam sınıf simülasyonu ve canlı Boss Finali not akışı çalıştırılabilir.

---

## 4 Tur / 8 Görev ve 3 Altın Kural

| Görev | Başlık | Okul Benzetmesi & Kural |
| :--- | :--- | :--- |
| **1/8** | Optik Form Avı (`setState`) | **Altın Kural 1:** *"Değiştir ve haber ver."* |
| **2/8** | 16ms Tahta Silme Krizi | Tek kelime için bütün tahtayı silme; durumu daralt ve `const` afiş kullan. |
| **3/8** | Zarf Tuzağı (`ValueNotifier`) | Aynı zarfa kâğıt koymak (`add`) zarfı değiştirmez; `[...notlar.value, yeni]` ata. |
| **4/8** | Okul Anonsuna Erken Kayıt (`InheritedWidget`) | Okula kaydın tamamlanmadan (`initState`) anons listesine giremezsin; `build()` içinde oku. |
| **5/8** | En Yakın Ortak Ata (`ChangeNotifierProvider`) | **Altın Kural 2:** *"Durumu, onu kullananların en yakın ortak atasına (`MaterialApp` üstüne) koy."* |
| **6/8** | Sekreterlik Dilekçesi (`Consumer` / `read`) | Panoyu izlerken `Consumer` / `watch`, dilekçe verirken (`onPressed`) `context.read` kullan. |
| **7/8** | `MultiProvider` Sırası ve `Selector` | **Altın Kural 3:** *"Sadece ihtiyacın olanı dinle."* (`Selector<NotDeposu, int>`) |
| **8/8** | **Canlı Boss Finali + `flutter test`** | Kayıp **Kırtasiye** notunun kurtarılması, 30 telefondan canlı `NotDeposu.ekle()` akışı ve birim testi doğrulaması. |

---

## Yerel Kurulum ve Çalıştırma

```bash
npm install
npm run dev
```

Üretim derlemesi (`dist/`):

```bash
npm run build
npm run preview
```
