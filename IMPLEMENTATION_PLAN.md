# IMPLEMENTATION PLAN — 16ms: State Kurtarma Operasyonu

## 1. Proje Künyesi ve Hedef Depo
- **Proje Adı:** 16ms · State Kurtarma Operasyonu (Durum Yönetimi Simülasyonu & Canlı Hata Avı Arenası)[cite: 2]
- **GitHub Deposu:** `https://github.com/Faruk-T/mobil_programlama`
- **Canlı Yayın Adresi (GitHub Pages):** `https://faruk-t.github.io/mobil_programlama/`[cite: 2]
- **Ders ve Konu:** Mobil Programlama · Hafta 10 — Durum Yönetimi I: Ekran neden güncellenmiyor? (`setState`’ten `Provider`’a, adım adım)[cite: 1]
- **Hazırlayan Ekip:** Yaşar Can Sandallı · Tamer Çelik · Faruk Tazeoğlu · Muayad Jumaah[cite: 1, 2]
- **Mimari Kısıt:** Sıfır harici veritabanı (Supabase, Firebase, SQL veya `.env` API anahtarı kesinlikle kullanılmayacaktır). Uygulama %100 statik tek bir SPA olarak derlenecek, GitHub Pages üzerinden yayınlanacak ve sınıftaki 30 öğrenci kendi cep telefonlarından (`iOS Safari` / `Android Chrome`) QR kod okutarak takılmadan katılacaktır[cite: 2, 4].

---

## 2. Sunum Bilgi Tabanı (Birebir İşlenecek Konu ve Benzetmeler)

Uygulamadaki tüm simülasyon davranışları, kod soruları ve ipucu kartları sunumdaki **"Notlarım"** uygulamasını ve okul benzetmelerini birebir yansıtmalıdır[cite: 1]:

1. **Başlangıç Hatası ("Kırtasiye Nerede?"):**
   - Başlangıçta listede 3 not vardır: **Market** (*"Süt, ekmek, yumurta"*), **Ödev** (*"Flutter haftalık görev"*) ve **Toplantı** (*"Perşembe 14.00"*)[cite: 1].
   - Ekleme ekranından başlığı **Kırtasiye**, içeriği **Defter, kalem** olan yeni bir not kaydedilir; kod hata vermez, uygulama çökmez ve not bellekte durur ancak liste ekranına dönüldüğünde görünmez[cite: 1].
2. **Bölüm 1 — Flutter Çizim Mantığı ve `setState`:**
   - Flutter ekranı yamamaz; **`Ekran = build(durum)`** formülüyle elindeki bilgiden baştan çizer[cite: 1].
   - **Öğretmen ve Tahta Benzetmesi:** Öğretmenin yoklama defteri = `Durum (state)`, deftere bakıp tahtaya yazmak = `build()`, tahta = `Ekran`, *"Defter değişti, tahtayı yenile"* demek = `setState()`[cite: 1].
   - **Optik Form Benzetmesi ve Altın Kural 1:** `_SayacState` içinde `setState` silinip sadece `_sayi++` yazılırsa düğmeye 3 kez basıldığında `_sayi` bellekte 3 olur ama ekranda `"Dokunma: 0"` yazar; cevabı bilmek yetmez, optiğe kodlanmazsa sınav sistemi görmez[cite: 1]. **Altın Kural 1: "Değiştir ve haber ver."**[cite: 1]
   - **16 ms Kare Bütçesi:** Saniyede 60 kare (60 FPS) için bir kareyi hazırlamaya yalnızca **yaklaşık 16 ms** süre vardır[cite: 1]. `setState` bulunduğu sayfanın tamamını yeniden çizdiği için arama kutusuna `"Kırtas|"` yazılırken durum sayfada tutulursa tüm not kartları gereksiz çizilir (*"tek bir kelime değişti diye bütün tahtayı silip baştan yazmak"*)[cite: 1, 3].
   - **Daraltma ve Sınır:** Durum onu kullanan en küçük parçaya (arama kutusuna) indirilmeli, değişmeyen parçalar `const` (*"tahtanın üstüne asılı afiş"*) yapılmalıdır[cite: 1]. Ancak bilgi birden çok yerde gerekiyorsa ara katmanlar veriyi kullanmadan taşır (*"elden ele not taşıma"*) ve ayrı bir ekran olan `EklemeEkrani` liste ekranının `State`’ine ulaşamaz[cite: 1].
3. **Bölüm 2 — `ValueNotifier` ve `InheritedWidget`:**
   - **Hastane Sıra Ekranı Benzetmesi (`ValueNotifier`):** Tek değer (`value`) tutar, değişince sadece bekleyen dinleyicilere (`listener`) *"dıt"* sesiyle haber verir, aynı değer tekrar atanırsa (`sira.value = 1` üst üste çağrılırsa) haber vermez[cite: 1]. `ValueListenableBuilder<int>` yalnızca kendi küçük parçasını yeniden çizer[cite: 1].
   - **Zarf Tuzağı:** `notlar.value.add(yeni)` aynı listenin içine ekleme yaptığı için (*"aynı zarfın içine kâğıt koymak"*) değişiklik sayılmaz; doğrusu `notlar.value = [...notlar.value, yeni]` ile yeni liste atamaktır[cite: 1, 4].
   - **Okul Anons Sistemi (`InheritedWidget`):** Müdür bir kez anons eder, aradaki koridorlar veri taşımaz, `NotKapsami.of(context)` çağıran sınıflar dinleyici olur, `updateShouldNotify` farkı denetler[cite: 1]. `of(context)` çağrısı `build` ve `didChangeDependencies` içinde çalışır ama widget henüz ağaca tam yerleşmediği için `initState` içinde hata verir (*"okula kaydın tamamlanmadan anons listesine giremezsin"*)[cite: 1].
4. **Bölüm 3 — `ChangeNotifier` ve `Provider`:**
   - **Sekreterlik ve Giriş Holü Duyuru Panosu Benzetmesi:** Kayıtları tutup duyuran sekreterlik = `ChangeNotifier`, panoyu giriş holüne asmak = `ChangeNotifierProvider`, panoyu takip eden öğrenci = `context.watch`, sekretere dilekçe veren öğrenci = `context.read`[cite: 1].
   - **`NotDeposu` ve Altın Kural 2:** Veri ekranlardan ayrılıp `NotDeposu extends ChangeNotifier` sınıfına taşınır; `_notlar` gizlidir, `List.unmodifiable(_notlar)` ile dışarı açılır, `ekle()` sonunda `notifyListeners()` çağrılır[cite: 1]. Sağlayıcı `MaterialApp`’in üstüne yerleştirilir (**Altın Kural 2: "Durumu, onu kullananların en yakın ortak atasına koy."**)[cite: 1]. Sayfanın sadece değişen köşesini (ör. `AppBar` not sayacını) çizmek için `Consumer<NotDeposu>` kullanılır[cite: 1].
5. **Bölüm 4 — Ölçekleme, Durum Modelleme ve Birim Testi:**
   - **`MultiProvider` Sırası:** Sağlayıcılar yukarıdan aşağı iç içe kurulduğu için `EtiketDeposu(c.read<Ayarlar>())` satırından önce `Ayarlar` tanımlanmalıdır (*"müdürlük kurallarına göre çalışan kantin için önce müdürlük kurulmalıdır"*)[cite: 1].
   - **`Selector` ve Altın Kural 3:** Sınav panosunda sadece kendi satırına bakmak gibi, `Selector<NotDeposu, int>` veya `context.select((NotDeposu d) => d.notlar.length)` sadece seçilen parça değiştiğinde çizer; bir notun metni değiştiğinde not sayısı değişmediği için sayaç çizilmez (**Altın Kural 3: "Sadece ihtiyacın olanı dinle."**)[cite: 1].
   - **Modelleme ve `flutter test`:** Hesaplanabilen bilgi (`int get adet => _notlar.length`, `bool get bos => _notlar.isEmpty`) ayrı değişkende saklanmaz, her seferinde hesaplanır[cite: 1]. `ChangeNotifier` emülatör açmadan `flutter test` ile sınanırken hem sonucun doğruluğu (`expect(depo.adet, ...)`) hem de `notifyListeners()` çağrısı (`expect(haber, ...)`) denetlenir[cite: 1, 5].

---

## 3. Veritabanısız (Zero-DB) Gerçek Zamanlı Mimari

- **Teknoloji Yığını:** Vite + React 19 + TypeScript + Tailwind CSS + `mqtt` (browser WSS) + `qrcode.react` + `@iconify/react` (`fluent-color` ve `lucide` ikon setleri).
- **Tek URL — Otomatik Mod Seçimi:**
  - Parametresiz açılış (`https://faruk-t.github.io/mobil_programlama/`): **Tahta / Projeksiyon Ekranı (Host Mode)**[cite: 2]. (Küçük ekranlı telefondan parametresiz girilirse 4 haneli `ODA KODU` ile katılma kutusu da gösterilir.)
  - QR Kod ile açılış (`?room=K7M2&b=0`): Doğrudan **Öğrenci Mobil Kumandası (Player Mode)**[cite: 4].
- **GitHub Pages Alt Dizin Uyumu:** `vite.config.ts` içinde mutlaka `base: './'` kullanılacak; QR kod linki `new URL(window.location.href)` üzerinden dinamik üretilecektir.
- **Tahta Belleği = Veritabanı (`RAM + localStorage`):**
  - Host tarayıcısı tüm oyuncuları, puanları, serileri (`streak`), cevapları ve eklenen canlı notları bellekte tutar ve her güncellemede `localStorage` (`mp_w10_host_{roomCode}`) içine yedekler; sayfa yenilense bile oyun kayıpsız devam eder.
  - Öğrenci telefonları `localStorage` içinde `playerId` (`crypto.randomUUID()`) ve `nickname` saklar; öğrenci sayfayı yenilese bile aynı puanla kaldığı turdan devam eder.
- **4 Yedekli `MQTT-over-WSS` Mesajlaşma Katmanı (`src/network/mqttTransport.ts`):**
  - Üyeliksiz ve anahtarsız genel WSS broker listesi:
    - `0`: `wss://broker.emqx.io:8084/mqtt`
    - `1`: `wss://broker.hivemq.com:8884/mqtt`
    - `2`: `wss://mqtt.eclipseprojects.io:443/mqtt` (Port 443 kampüs güvenlik duvarı uyumu)
    - `3`: `wss://test.mosquitto.org:8081/mqtt`
  - Host açılışta en hızlı yanıt veren WSS sunucusunu seçip indeksini (`b=0..3`) QR URL'sine yazar ve üst barda `WSS Bağlı · 18ms` rozetini gösterir (tıklanınca manuel broker değiştirme menüsü açılır)[cite: 2].
  - **Topic Yapısı (`mp-hafta10-2026/{roomCode}`):**
    - `.../state` (Host -> Telefonlar, `qos: 1, retain: true`): Aktif faz, görev indeksi, kalan süre, simülatör durumu ve liderlik özeti. `retain: true` sayesinde sonradan bağlanan veya ekran kilidini açan telefon anında senkron olur.
    - `.../join` (Telefon -> Host, `qos: 1`): `{ playerId, nickname, ts }`.
    - `.../answer` (Telefon -> Host, `qos: 1`): `{ playerId, questionIndex, optionId, elapsedMs }`. Host mükerrer cevapları `${playerId}_${questionIndex}` ile engeller ve 30 kişi aynı anda bastığında `state` yayınını `200ms` throttle ederek sıfır takılma sağlar.
    - `.../note` (Telefon -> Host, `qos: 1`): `{ playerId, nickname, baslik, icerik }`.
- **Dahili 30-Bot Simülatörü (`Bot Ekle (+30 Bot)`):** Host ekranlarının sağ alt köşesindeki `Bot Ekle (+30 Bot)` butonu[cite: 2, 5] tıklandığında 30 sanal öğrenci odaya katılır, her soruda gerçekçi sürelerle cevap verir ve Boss Finalinde canlı notlar gönderir (internet tamamen kesilse bile sunum kusursuz tamamlanır).

---

## 4. Görsel Tasarım Sistemi (`mockups/` Klasörüyle Birebir Uyum) ve Mobil Kurallar

`mockups/` klasöründeki 4 ekran görüntüsü birincil tasarım referansıdır[cite: 2, 3, 4, 5]:

- **Renk Paleti (Mor/Pembe Yapay Zeka Gradyanı Kesinlikle Yasaktır):**
  - Ana Arka Plan: `#0B1120` (Derin Arduvaz Karbon)[cite: 2]
  - Kart Yüzeyleri ve Kenarlıklar: `#131C31` yüzey, `#1E293B` ince kenarlık (`1px`)[cite: 2]
  - Simülatör İçi "Notlarım" Ekranı: `#F8FAFC` aydınlık zemin, beyaz not kartları[cite: 3, 5]
  - **Rebuild Turuncusu (`#F97316`):** Yeniden çizilen widget kenarlık parlaması ve `Rebuild: N` rozetleri[cite: 1, 3]
  - **Optimize / 60 FPS Yeşili (`#10B981`):** `< 16 ms` performans barı, `Operasyonu Başlat` butonu, doğru seçim vurgusu ve `Rebuild: 0` muaf rozeti[cite: 2, 4, 5]
  - **Darboğaz Kırmızısı (`#EF4444`):** `48 ms / 16 ms · Kasıyor (21 FPS)` performans uyarısı[cite: 3]
- **4 Temel Ekran Düzeni:**
  1. **Projeksiyon Lobi (`HostLobby`):** Üst barda `MOBİL PROGRAMLAMA · HAFTA 10`, orta adres kutusunda `faruk-t.github.io/mobil_programlama`, sağda `WSS Bağlı · ms` ve `60 FPS · HOST` rozetleri[cite: 2]. Sol kartta büyük beyaz QR kod ve kopyalanabilir turuncu `ODA: XXXX` kutusu; sağ kartta ilerleme çubuklu `Katılan Geliştiriciler (N/30)` 4 sütunlu öğrenci gridi; alt barda ekip isimleri, yeşil `Operasyonu Başlat` ve `Bot Ekle (+30 Bot)` butonları[cite: 2].
  2. **Projeksiyon Görev Arenası (`HostArena`):** Sol panelde `Canlı Simülatör (Telefon Önizleme)`, üstünde canlı ms/FPS barı ve altında gerçek zamanlı `Rebuild: N` rozetli "Notlarım" telefon çerçevesi[cite: 3]. Sağ panelde `TUR X · GÖREV Y/8` başlığı, sağ üstte turuncu dairesel saniye sayacı, ortada satır numaralı ve hatalı satırı turuncu vurgulu (`JetBrains Mono`) Dart kod bloğu, altında `N/30 Öğrenci Cevapladı` yeşil ilerleme barı (son cevaplayan öğrenci etiketleriyle) ve A/B/C/D seçenek kartları; sağ altta `Süreyi Durdur` ve `Sonuçları Göster` / `Sonraki Görev` butonları[cite: 3].
  3. **Öğrenci Mobil Kumandası (`MobilePlayer`):** Üstte `ODA: XXXX · ms` ve `Seri: 1.6x · Puan` rozetleri[cite: 4]. Görev aşamasında mobil genişliğe tam sığan kod kutusu, başparmak dostu A/B/C/D butonları, seçim sonrası altta turuncu çerçeveli okul benzetmesi ipucu kartı ve dairesel süre sayacı[cite: 4]. Boss Finali aşamasında ise `Yeni Not Ekle` kartı (`Başlık`, `İçerik` inputları, tam genişlik yeşil `NotDeposu.ekle() · Tahtaya Gönder` butonu ve `Tahtadaki Listeye Eklendi!` onayı)[cite: 4].
  4. **Boss Finali, Liderlik ve `flutter test` Ekranı (`HostBossFinale` & `HostPodium`):** Sol simülatörde yeşil `9 ms / 16 ms · Optimize (60 FPS)` barı, üstte `Consumer · Rebuild: N` turuncu rozeti, arama kutusunda yeşil `Rebuild: 0` rozeti ve kayıp `Kırtasiye` notuyla birlikte öğrencilerden gelen canlı not kartları[cite: 5]. Sağ üstte `Canlı Liderlik Tablosu (Top 5)` (`5/5 Doğru`, `Streak 5x` rozetleriyle); sağ altta macOS pencere noktalı koyu `flutter test · Emülatörsüz Birim Testi` terminali (`PASS: expect(depo.adet, ...)` — cevap doğru, `PASS: expect(haber, ...)` — optiğe kodlandı (`notifyListeners`), `PASS: expect(depo.notlar, isUnmodifiable)`)[cite: 1, 5].
- **%100 Mobil Uyumluluk Kuralları:**
  - Mobil ekranlarda `min-h-[100dvh]` ve `pb-[max(1rem,env(safe-area-inset-bottom))]` zorunludur.
  - iOS Safari'nin inputa tıklayınca ekranı bozan otomatik zoom yapmaması için tüm `<input>` ve `<textarea>` elemanları **en az `16px` (`text-base`)** yazı boyutunda olmalıdır.
  - Tüm dokunma hedefleri en az `52px` yüksekliğinde, `touch-action: manipulation` özellikli ve `320px–430px` ekranlarda sıfır yatay taşmalı (`overflow-x-hidden`) olmalıdır.
  - `navigator.wakeLock?.request('screen')` ile oyun boyunca telefon ekranının kapanması önlenmeli ve `visibilitychange` olayında WSS bağlantısı otomatik tazelenmelidir.

---

## 5. 4 Tur / 8 Görevlik Tam Oyun Akışı (`src/data/questions.ts`)

Puan formülü (20 sn süre): `Math.round((1000 - (elapsedMs / 20000) * 500) * Math.min(2.0, 1 + streak * 0.2))`

1. **Tur 1 · Görev 1/8 — Optik Form Avı (`setState`):** `_SayacState` içinde `onPressed: () => _sayi++` yazılmış; 3 kez basıldığı halde ekranda `"Dokunma: 0"` yazıyor[cite: 1]. Doğru çözüm: `onPressed: () => setState(() => _sayi++)`[cite: 1]. Benzetme: *Optik Form — Cevabı bilmek yetmez, optiğe kodlamazsan sistem görmez (Altın Kural 1: Değiştir ve haber ver)*[cite: 1].
2. **Tur 1 · Görev 2/8 — 16ms Tahta Silme Krizi (Kapsam Daraltma):** Arama kutusuna `"Kırtas|"` yazılırken `aramaKelimesi` ana sayfada tutulduğu için 40 kartın hepsi çiziliyor (`48 ms`)[cite: 1, 3]. Doğru çözüm: *Arama durumunu kendi küçük widget’ına indirmek ve değişmeyen widget’ları `const` yapmak*[cite: 1]. Benzetme: *Tahtadaki tek kelime için tüm tahtayı silme; değişmeyenleri `const` afiş gibi as*[cite: 1].
3. **Tur 2 · Görev 3/8 — Zarf Tuzağı (`ValueNotifier`):** `notlar.value.add(yeni);` çalıştığı halde `ValueListenableBuilder` ekranı güncellemiyor[cite: 1, 4]. Doğru çözüm: `notlar.value = [...notlar.value, yeni];`[cite: 1, 4]. Benzetme: *Zarf Benzetmesi — Aynı zarfa kâğıt koymak zarfı değiştirmez; yeni liste atanmalıdır*[cite: 1, 4].
4. **Tur 2 · Görev 4/8 — Okul Anonsuna Erken Kayıt (`InheritedWidget`):** `NotKapsami.of(context).notlar` çağrısı `initState()` içinde yapıldığı için uygulama hata veriyor[cite: 1]. Doğru çözüm: *Okumayı `build()` (veya `didChangeDependencies()`) içine taşımak*[cite: 1]. Benzetme: *Okula kaydın tamamlanmadan anons listesine giremezsin*[cite: 1].
5. **Tur 3 · Görev 5/8 — En Yakın Ortak Ata (`ChangeNotifierProvider`):** Liste, Ayrıntı ve Ekleme ekranlarının hepsinin aynı `NotDeposu`’na ulaşması için sağlayıcı nereye konmalıdır[cite: 1]? Doğru çözüm: *`MaterialApp`’in üstüne (`runApp` köküne)*[cite: 1]. Benzetme: *Altın Kural 2 — Giriş holündeki duyuru panosunu her sınıf görür*[cite: 1].
6. **Tur 3 · Görev 6/8 — Sekreterlik Dilekçesi ve Pano Takibi (`watch` / `read` / `Consumer`):** `AppBar`’da sadece not sayısını göstermek ve `"Kaydet"` düğmesinde `ekle()` çağırmak için doğru üçlü hangisidir[cite: 1]? Doğru çözüm: *Sayaçta `Consumer<NotDeposu>` (veya `watch`), düğmenin `onPressed` metodunda `context.read<NotDeposu>().ekle(yeni)`*[cite: 1].
7. **Tur 4 · Görev 7/8 — `MultiProvider` Sırası ve `Selector` Keskinliği:** `EtiketDeposu(c.read<Ayarlar>())` bağımlılığı ve bir notun metni değiştiğinde not sayacının yeniden çizilmemesi nasıl sağlanır[cite: 1]? Doğru çözüm: *`Ayarlar` sağlayıcısını üste yazmak ve sayaçta `Selector<NotDeposu, int>` ile sadece `depo.notlar.length` seçmek*[cite: 1]. Benzetme: *Altın Kural 3 — Sınav panosunda sadece kendi satırına bak*[cite: 1].
8. **Tur 4 · Görev 8/8 — CANLI BOSS FİNALİ ("Kırtasiye Nerede?" Operasyonu + `flutter test`):**
   - 30 öğrencinin telefonunda canlı **`Yeni Not Ekle`** formu açılır[cite: 1, 4].
   - Önce kayıp **`Kırtasiye — Defter, kalem`** notu otomatik kurtarılır, ardından 30 öğrencinin telefonundan gönderdiği notlar tahtadaki optimize **"Notlarım"** simülatörüne gerçek zamanlı akar (`9 ms · 60 FPS`, arama kutusu `Rebuild: 0`, sadece üstteki `Consumer` sayacı güncellenir)[cite: 1, 5].
   - Sağ alttaki `flutter test` birim testi konsolu canlı çalıştırılır ve ardından tam ekran ilk 5 Podyum kutlamasıyla operasyon tamamlanır[cite: 5].

---

## 6. Klasör Ağacı ve 12 Adımlı Atomic Commit Kuralları

~~~text
mobil_programlama/
├── IMPLEMENTATION_PLAN.md
├── mockups/                           # Kullanıcı tarafından eklenen 4 UI referans görseli
├── index.html
├── package.json
├── vite.config.ts                     # base: './'
├── .github/workflows/deploy.yml       # Otomatik GitHub Pages yayını
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── types/game.ts
    ├── utils/
    │   ├── url.ts
    │   └── storage.ts
    ├── network/
    │   ├── mqttTransport.ts
    │   └── botSimulator.ts
    ├── data/questions.ts
    └── components/
        ├── simulator/
        │   ├── RebuildBox.tsx
        │   ├── FrameBudgetBar.tsx
        │   ├── NotlarimSimulator.tsx
        │   └── FlutterTestConsole.tsx
        ├── host/
        │   ├── HostTopBar.tsx
        │   ├── HostLobby.tsx
        │   ├── HostArena.tsx
        │   ├── HostBossFinale.tsx
        │   └── HostPodium.tsx
        └── player/
            ├── MobileJoin.tsx
            ├── MobileCodeTask.tsx
            ├── MobileAddNoteForm.tsx
            └── MobileFinalScore.tsx
~~~

### Zorunlu Atomic Commit Disiplini
- Asla tüm projeyi tek bir dev commit içine yığma.
- Aşağıdaki 12 adımı sırayla uygula; **her adımda önce `npm run build` ile sıfır hata olduğunu doğrula**, ardından yalnızca o adıma ait dosyaları `git add <dosyalar>` ile ekleyip tam olarak belirtilen Conventional Commit mesajıyla commit at:

1. `chore(init): scaffold vite react ts tailwind project with relative base path`
2. `docs(plan): add unified implementation plan and reference mockups`
3. `feat(types): define zero-db game state contracts and localStorage recovery utils`
4. `feat(network): implement 4-broker mqtt-over-wss transport with retained state sync`
5. `feat(data): add week 10 state management tasks, code snippets and school analogies`
6. `feat(simulator): build live Notlarim phone preview with orange rebuild x-ray`
7. `feat(test-runner): add interactive flutter test console for NotDeposu verification`
8. `feat(host-lobby): implement projector lobby screen with dynamic qr and developer grid`
9. `feat(host-arena): implement split-screen 16ms bottleneck arena and live answer tracker`
10. `feat(host-finale): build boss finale live note feed, top 5 leaderboard and podium`
11. `feat(player-mobile): implement thumb-friendly mobile controller and live add-note form`
12. `feat(bots-ci): add +30 bot classroom simulator, github pages workflow and readme`