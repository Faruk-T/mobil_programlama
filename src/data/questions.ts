import type { NoteItem, QuestionTask } from '../types/game';

export const TEAM_CREDITS =
  'Hazırlayanlar: Yaşar Can Sandallı · Tamer Çelik · Faruk Tazeoğlu · Muayad Jumaah';

export const TEAM_MEMBERS = [
  'Yaşar Can Sandallı',
  'Tamer Çelik',
  'Faruk Tazeoğlu',
  'Muayad Jumaah',
] as const;

export const GOLDEN_RULES = [
  {
    number: 1,
    title: 'Altın Kural 1',
    rule: 'Değiştir ve haber ver.',
    detail: 'Durumu bellekte değiştirmek yetmez; setState veya notifyListeners ile çizim motoruna haber verilmelidir.',
  },
  {
    number: 2,
    title: 'Altın Kural 2',
    rule: 'Durumu, onu kullananların en yakın ortak atasına koy.',
    detail: 'Birden çok ekranın paylaştığı NotDeposu, MaterialApp üstündeki ortak köke yerleştirilir.',
  },
  {
    number: 3,
    title: 'Altın Kural 3',
    rule: 'Sadece ihtiyacın olanı dinle.',
    detail: 'Consumer ve Selector ile yalnızca gerçekten değişen küçük widget parçası yeniden çizilir (< 16 ms / 60 FPS).',
  },
] as const;

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'init-market',
    baslik: 'Market',
    icerik: 'Süt, ekmek, yumurta',
    isInitial: true,
    createdAt: 1000,
  },
  {
    id: 'init-odev',
    baslik: 'Ödev',
    icerik: 'Flutter haftalık görev',
    isInitial: true,
    createdAt: 2000,
  },
  {
    id: 'init-toplanti',
    baslik: 'Toplantı',
    icerik: 'Perşembe 14.00',
    isInitial: true,
    createdAt: 3000,
  },
];

export const RECOVERED_KIRTASIYE_NOTE: NoteItem = {
  id: 'recovered-kirtasiye',
  baslik: 'Kırtasiye',
  icerik: 'Defter, kalem',
  author: 'Sistem Kurtarma',
  isRecoveredKirtasiye: true,
  createdAt: 4000,
};

export function createInitialNotesList(): NoteItem[] {
  return INITIAL_NOTES.map((note) => ({ ...note }));
}

export const TASK_DURATION_SEC = 35;
export const TASK_DURATION_MS = 35000;

/**
 * Score formula (35s window):
 * Math.round((1000 - (elapsedMs / 35000) * 500) * Math.min(2.0, 1 + streak * 0.2))
 */
export function calculateQuestionScore(
  isCorrect: boolean,
  elapsedMs: number,
  currentStreak: number,
): number {
  if (!isCorrect) return 0;
  const clampedMs = Math.max(0, Math.min(TASK_DURATION_MS, elapsedMs));
  const speedBase = 1000 - (clampedMs / TASK_DURATION_MS) * 500;
  const multiplier = Math.min(2.0, 1 + currentStreak * 0.2);
  return Math.round(speedBase * multiplier);
}

export function formatStreakMultiplier(streak: number): string {
  const mult = Math.min(2.0, 1 + Math.max(0, streak) * 0.2);
  return `${mult.toFixed(1)}x`;
}

export const QUESTIONS: QuestionTask[] = [
  {
    index: 0,
    round: 1,
    taskLabel: 'TUR 1 · GÖREV 1/8',
    title: 'Optik Form Avı (setState)',
    mobileSubtitle: 'Optik Forma Kodla!',
    prompt:
      '_SayacState içinde düğmeye 3 kez basıldığı halde bellekte _sayi = 3 oluyor ama ekranda hâlâ "Dokunma: 0" yazıyor. Ekran = build(durum) döngüsünü tetiklemek için doğru düzeltme hangisidir?',
    codeLines: [
      'class _SayacState extends State<SayacWidget> {',
      '  int _sayi = 0; // Öğretmenin yoklama defteri',
      '',
      '  @override',
      '  Widget build(BuildContext context) {',
      '    return ElevatedButton(',
      '      // HATA: Defter değişti ama tahtaya haber verilmedi!',
      '      onPressed: () => _sayi++,',
      '      child: Text("Dokunma: $_sayi"),',
      '    );',
      '  }',
      '}',
    ],
    highlightLines: [7, 8],
    options: [
      { id: 'A', text: 'onPressed: () { _sayi = _sayi + 1; }' },
      { id: 'B', text: 'onPressed: () => setState(() => _sayi++)' },
      { id: 'C', text: 'onPressed: () => build(context)' },
      { id: 'D', text: 'final int _sayi = 3; // Sabit tanımlamak' },
    ],
    correctOptionId: 'B',
    durationSec: 35,
    analogy: {
      icon: 'lucide:clipboard-check',
      badgeTitle: 'Optik Form Benzetmesi: Değiştir ve haber ver',
      shortHint: 'Cevabı bilmek yetmez, optiğe kodlamazsan sınav sistemi görmez!',
      fullExplanation:
        'Öğretmenin yoklama defteri (_sayi) değişse bile "tahtayı yenile" (setState) denmezse Flutter build() metodunu yeniden çalıştırmaz. Altın Kural 1: Değiştir ve haber ver.',
      goldenRule: 'Altın Kural 1: Değiştir ve haber ver.',
    },
    simulatorProblemMode: 'counter-broken',
    simulatorSolvedMode: 'counter-fixed',
    simulatorCaptionProblem:
      'Düğmeye 3 kez basıldı: Bellekte _sayi = 3 ama setState çağrılmadığı için ekranda "Dokunma: 0" kaldı!',
    simulatorCaptionSolved:
      'setState(() => _sayi++) ile durum değişikliği bildirildi ve sadece sayaç kartı güncellendi!',
  },
  {
    index: 1,
    round: 1,
    taskLabel: 'TUR 1 · GÖREV 2/8',
    title: '16ms Tahta Silme Krizi',
    mobileSubtitle: '16ms Kare Bütçesini Koru!',
    prompt:
      'Arama kutusuna her harf girildiğinde tüm sayfanın (40+ kartın) baştan çizilmesini engellemek için kodda ne yapılmalıdır?',
    codeLines: [
      'class _NotlarSayfasiState extends State<NotlarSayfasi> {',
      '  String aramaKelimesi = ""; // ⚠️ Sorun: Durum sayfa düzeyinde!',
      '',
      '  @override',
      '  Widget build(BuildContext context) {',
      '    return Scaffold(',
      '      body: Column(',
      '        children: [',
      '          AramaKutusu(',
      '            onChanged: (v) => setState(() => aramaKelimesi = v),',
      '          ), // 🔴 Her karakterde tüm sayfayı tetikler!',
      '          Expanded(',
      '            child: NotListesi(notlar: _notlar), // Gereksiz rebuild!',
      '          ),',
    ],
    highlightLines: [9, 10, 11],
    options: [
      {
        id: 'A',
        text: "Arama durumunu küçük AramaKutusu widget'ına indirmek ve değişmeyen kartları const yapmak",
      },
      {
        id: 'B',
        text: 'Her harfte Timer.periodic ile tüm Scaffold ağacını yeniden kurmak',
      },
      {
        id: 'C',
        text: 'setState yerine doğrudan NotListesi.build(context) çağırmak',
      },
      {
        id: 'D',
        text: '16ms sınırını aşmamak için arama kutusunu tamamen devre dışı bırakmak',
      },
    ],
    correctOptionId: 'A',
    durationSec: 35,
    analogy: {
      icon: 'lucide:school',
      badgeTitle: 'Tahta & Afiş Benzetmesi: Kapsamı daralt ve const kullan',
      shortHint: 'Tek kelime değişti diye bütün tahtayı silip baştan yazma!',
      fullExplanation:
        '60 FPS için kare başına yalnızca ~16 ms bütçemiz var. Tek bir harf için tüm sayfada setState çağırmak bütün tahtayı silip baştan yazmaktır (48 ms). Durum en küçük parçaya indirilmeli, değişmeyenler const afiş yapılmalıdır.',
    },
    simulatorProblemMode: 'page-setstate-lag',
    simulatorSolvedMode: 'scoped-const-fast',
    simulatorCaptionProblem:
      'Durum sayfa düzeyinde tutulduğu için her karakterde tüm sayfa yeniden çiziliyor! (Turuncu: Rebuild)',
    simulatorCaptionSolved:
      'Durum AramaKutusu içine daraltıldı ve sabit kartlar const yapıldı: 10 ms · 60 FPS!',
  },
  {
    index: 2,
    round: 2,
    taskLabel: 'TUR 2 · GÖREV 3/8',
    title: 'Zarf Tuzağı (ValueNotifier)',
    mobileSubtitle: 'Zarf Tuzağını Çöz!',
    prompt:
      'Zarf benzetmesine göre listenin güncellenmesi için doğru satır hangisidir?',
    codeLines: [
      'final notlar = ValueNotifier<List<Not>>([]);',
      'void yeniNotEkle(Not yeni) {',
      '  // HATA: Liste referansı değişmedi!',
      '  notlar.value.add(yeni);',
      '}',
    ],
    highlightLines: [4],
    options: [
      { id: 'A', text: 'notlar.value.add(yeni);' },
      { id: 'B', text: 'notlar.value = [...notlar.value, yeni];' },
      { id: 'C', text: 'notlar.value.insert(0, yeni);' },
      { id: 'D', text: 'notlar.notifyListeners();' },
    ],
    correctOptionId: 'B',
    durationSec: 35,
    analogy: {
      icon: 'lucide:mail',
      badgeTitle: 'Zarf Benzetmesi: Yeni liste atanmalı',
      shortHint: 'Zarf aynı kalırsa ValueNotifier değişiklik görmez!',
      fullExplanation:
        'Hastane sıra ekranı (ValueNotifier) eski ve yeni değeri == ile karşılaştırır. Aynı zarfın içine kâğıt koymak (add) zarfın referansını değiştirmez; [...notlar.value, yeni] ile yeni bir liste atanmalıdır.',
    },
    simulatorProblemMode: 'valuenotifier-envelope-bug',
    simulatorSolvedMode: 'valuenotifier-spread-fixed',
    simulatorCaptionProblem:
      'notlar.value.add(yeni) aynı liste referansını koruduğu için ValueListenableBuilder tetiklenmedi!',
    simulatorCaptionSolved:
      'notlar.value = [...notlar.value, yeni] yeni referans üretti; "Kırtasiye" anında listeye düştü!',
  },
  {
    index: 3,
    round: 2,
    taskLabel: 'TUR 2 · GÖREV 4/8',
    title: 'Okul Anonsuna Erken Kayıt (InheritedWidget)',
    mobileSubtitle: 'Anons Sistemine Doğru Anda Gir!',
    prompt:
      'NotKapsami.of(context).notlar çağrısı initState() içinde yapıldığında uygulama neden hata verir ve nasıl düzeltilmelidir?',
    codeLines: [
      'class _ListeGovdesiState extends State<ListeGovdesi> {',
      '  late List<Not> _gorunenNotlar;',
      '',
      '  @override',
      '  void initState() {',
      '    super.initState();',
      '    // 🔴 HATA: Widget henüz ağaca tam yerleşmedi!',
      '    _gorunenNotlar = NotKapsami.of(context).notlar;',
      '  }',
      '}',
    ],
    highlightLines: [7, 8],
    options: [
      { id: 'A', text: 'initState() metodunu async yapıp Future.delayed eklemek' },
      {
        id: 'B',
        text: 'NotKapsami.of(context) okumasını build() veya didChangeDependencies() içine taşımak',
      },
      { id: 'C', text: 'updateShouldNotify metodundan her zaman false döndürmek' },
      { id: 'D', text: 'context yerine GlobalKey().currentContext! zorlamak' },
    ],
    correctOptionId: 'B',
    durationSec: 35,
    analogy: {
      icon: 'lucide:radio',
      badgeTitle: 'Okul Anons Sistemi: Önce kaydını tamamla',
      shortHint: 'Okula kaydın tamamlanmadan (initState) anons listesine giremezsin!',
      fullExplanation:
        'InheritedWidget okulun merkezi anons sistemidir; aradaki koridorlar elden ele not taşımaz. Ancak initState aşamasında widget ağaca tam kayıtlı olmadığı için abonelik build() veya didChangeDependencies() içinde yapılmalıdır.',
    },
    simulatorProblemMode: 'inherited-initstate-error',
    simulatorSolvedMode: 'inherited-build-fixed',
    simulatorCaptionProblem:
      'initState içinde dependOnInheritedWidgetOfExactType çağrıldığı için Flutter kırmızı hata ekranı fırlattı!',
    simulatorCaptionSolved:
      'NotKapsami.of(context) build() içine taşındı; ara katmanlar veri taşımadan listeye erişti!',
  },
  {
    index: 4,
    round: 3,
    taskLabel: 'TUR 3 · GÖREV 5/8',
    title: 'En Yakın Ortak Ata (ChangeNotifierProvider)',
    mobileSubtitle: 'Duyuru Panosunu Giriş Holüne As!',
    prompt:
      '"Kırtasiye Nerede?" hatasında Liste, Ayrıntı ve Navigator.push ile açılan EklemeEkrani’nin aynı NotDeposu’nu paylaşması için sağlayıcı nereye yerleştirilmelidir?',
    codeLines: [
      'void main() {',
      '  runApp(',
      '    // NotlarSayfasi ve EklemeEkrani ayrı rotalardadır.',
      '    MaterialApp(',
      '      home: ChangeNotifierProvider(',
      '        // 🔴 HATA: Sadece NotlarSayfasi altında kaldı!',
      '        create: (_) => NotDeposu(),',
      '        child: const NotlarSayfasi(),',
      '      ),',
      '    ),',
      '  );',
      '}',
    ],
    highlightLines: [5, 6, 7],
    options: [
      { id: 'A', text: 'Sadece EklemeEkrani içindeki Kaydet düğmesinin üstüne' },
      { id: 'B', text: 'NotListesi içindeki her bir kartın kendi build metoduna' },
      {
        id: 'C',
        text: "MaterialApp'in üstüne (tüm ekranların en yakın ortak atası olan runApp köküne)",
      },
      { id: 'D', text: 'AramaKutusu TextField bileşeninin içine' },
    ],
    correctOptionId: 'C',
    durationSec: 35,
    analogy: {
      icon: 'lucide:layers',
      badgeTitle: 'Giriş Holü Duyuru Panosu: En yakın ortak ata',
      shortHint: 'Giriş holündeki duyuru panosunu okuldaki her sınıf ve rota görür!',
      fullExplanation:
        'Navigator.push yeni rotayı MaterialApp altında kardeş bir dal olarak açar. Sağlayıcı sadece ana sayfanın altına konursa EklemeEkrani aynı depoyu göremez; MaterialApp üstüne konulmalıdır.',
      goldenRule: 'Altın Kural 2: Durumu, onu kullananların en yakın ortak atasına koy.',
    },
    simulatorProblemMode: 'provider-wrong-ancestor',
    simulatorSolvedMode: 'provider-root-fixed',
    simulatorCaptionProblem:
      'Sağlayıcı MaterialApp altında kaldığı için EklemeEkrani yeni rotada ortak NotDeposu’na ulaşamıyor!',
    simulatorCaptionSolved:
      'ChangeNotifierProvider MaterialApp üstüne taşındı: Tüm ekranlar tek NotDeposu’nu paylaşıyor!',
  },
  {
    index: 5,
    round: 3,
    taskLabel: 'TUR 3 · GÖREV 6/8',
    title: 'Sekreterlik Dilekçesi ve Pano Takibi',
    mobileSubtitle: 'Consumer / watch ve read Ayrımı!',
    prompt:
      'AppBar’da yalnızca not sayacını yeniden çizmek ve "Kaydet" düğmesinin onPressed metodunda yeni not eklemek için doğru Provider kullanımı hangisidir?',
    codeLines: [
      '// 1) AppBar sağ köşe: Sadece sayı değişince çizilsin',
      'actions: [ ??? ],',
      '',
      '// 2) EklemeEkrani Kaydet butonu: Dinlemeden aksiyon tetiklesin',
      'ElevatedButton(',
      '  onPressed: () {',
      '    // 🔴 onPressed içinde context.watch kullanmak hatadır!',
      '    context.watch<NotDeposu>().ekle(yeniNot);',
      '  },',
      '  child: const Text("Kaydet"),',
      ')',
    ],
    highlightLines: [7, 8],
    options: [
      {
        id: 'A',
        text: 'Sayaçta context.read<NotDeposu>(), onPressed içinde context.watch<NotDeposu>()',
      },
      {
        id: 'B',
        text: 'Sayaçta Consumer<NotDeposu> (veya watch), onPressed içinde context.read<NotDeposu>().ekle(yeniNot)',
      },
      {
        id: 'C',
        text: 'Her iki yerde de doğrudan depo._notlar.add(yeniNot) çağırmak',
      },
      {
        id: 'D',
        text: 'onPressed içinde yeni bir ChangeNotifierProvider oluşturmak',
      },
    ],
    correctOptionId: 'B',
    durationSec: 35,
    analogy: {
      icon: 'lucide:building-2',
      badgeTitle: 'Sekreterlik & Pano: İzlerken watch/Consumer, dilekçe verirken read',
      shortHint: 'Panoyu takip eden öğrenci Consumer/watch, dilekçe veren öğrenci read kullanır!',
      fullExplanation:
        'AppBar sayacı duyuru panosunu izlediği için Consumer<NotDeposu> ile sadece kendi küçük köşesini çizer. Butonun onPressed olayı ise sekreterliğe tek seferlik dilekçe verir: context.read<NotDeposu>().ekle(yeniNot).',
    },
    simulatorProblemMode: 'consumer-watch-read',
    simulatorSolvedMode: 'consumer-watch-read',
    simulatorCaptionProblem:
      'onPressed içinde watch çağrılması Flutter assertion hatasına veya gereksiz aboneliklere yol açar!',
    simulatorCaptionSolved:
      'AppBar sayacı Consumer ile izleniyor, Kaydet düğmesi context.read ile sıfır ekstra rebuild yapıyor!',
  },
  {
    index: 6,
    round: 4,
    taskLabel: 'TUR 4 · GÖREV 7/8',
    title: 'MultiProvider Sırası ve Selector Keskinliği',
    mobileSubtitle: 'Sınav Panosunda Sadece Satırına Bak!',
    prompt:
      'EtiketDeposu(c.read<Ayarlar>()) bağımlılığının hatasız kurulması ve bir notun metni düzenlendiğinde AppBar not sayacının HİÇ çizilmemesi nasıl sağlanır?',
    codeLines: [
      'MultiProvider(',
      '  providers: [',
      '    // 🔴 HATA 1: Ayarlar henüz tanımlanmadan okunuyor!',
      '    ChangeNotifierProvider(create: (c) => EtiketDeposu(c.read<Ayarlar>())),',
      '    Provider(create: (_) => Ayarlar()),',
      '  ],',
      '  // 🔴 HATA 2: Not metni değişse bile sayaç yeniden çiziliyor!',
      '  child: Consumer<NotDeposu>(',
      '    builder: (_, d, __) => Text("${d.notlar.length} not"),',
      '  ),',
      ')',
    ],
    highlightLines: [3, 4, 8, 9],
    options: [
      {
        id: 'A',
        text: 'Ayarlar sağlayıcısını üste yazmak ve sayaçta Selector<NotDeposu, int> ile sadece d.notlar.length seçmek',
      },
      {
        id: 'B',
        text: 'EtiketDeposu üstte kalmak şartıyla tüm uygulamayı StatefulWidget yapmak',
      },
      {
        id: 'C',
        text: 'Not sayısını NotDeposu içinde ayrı bir int sayac alanında elle tutmak',
      },
      {
        id: 'D',
        text: 'NotDeposu içindeki List.unmodifiable koruması ve notifyListeners çağrısını kaldırmak',
      },
    ],
    correctOptionId: 'A',
    durationSec: 35,
    analogy: {
      icon: 'lucide:sliders-horizontal',
      badgeTitle: 'Müdürlük Sırası & Sınav Panosu: Sadece ihtiyacın olanı dinle',
      shortHint: 'Önce Ayarlar kurulur; Selector ise sadece not sayısı değiştiğinde çizer!',
      fullExplanation:
        'Müdürlük kurallarına bağlı kantin için MultiProvider’da önce Ayarlar tanımlanır. Sınav panosunda sadece kendi satırına bakmak gibi Selector<NotDeposu, int> yalnızca adet (notlar.length) değiştiğinde çalışır.',
      goldenRule: 'Altın Kural 3: Sadece ihtiyacın olanı dinle.',
    },
    simulatorProblemMode: 'selector-precision',
    simulatorSolvedMode: 'selector-precision',
    simulatorCaptionProblem:
      'Consumer tüm NotDeposu değişimlerini dinlerken Selector yalnızca seçilen int adet değiştiğinde çizim yapar!',
    simulatorCaptionSolved:
      'Selector<NotDeposu, int> aktif: Metin/arama değişimlerinde sayaç Rebuild: 0 (9 ms · 60 FPS)!',
  },
  {
    index: 7,
    round: 4,
    taskLabel: 'TUR 4 · GÖREV 8/8',
    title: 'CANLI BOSS FİNALİ · "Kırtasiye Nerede?" Operasyonu',
    mobileSubtitle: 'Notunu Tahtaya Gönder!',
    prompt:
      'Kayıp "Kırtasiye — Defter, kalem" notu kurtarıldı! Şimdi telefonunuzdan NotDeposu.ekle() çağrısıyla tahtadaki optimize Notlarım simülatörüne canlı not gönderin ve flutter test birim testlerini doğrulayın.',
    codeLines: [
      'class NotDeposu extends ChangeNotifier {',
      '  final List<Not> _notlar = [];',
      '  List<Not> get notlar => List.unmodifiable(_notlar);',
      '  int get adet => _notlar.length;',
      '  bool get bos => _notlar.isEmpty;',
      '',
      '  void ekle(Not yeni) {',
      '    _notlar.insert(0, yeni);',
      '    notifyListeners(); // ✅ Optiğe kodlandı, sadece dinleyenler çizilir!',
      '  }',
      '}',
    ],
    highlightLines: [9],
    options: [
      { id: 'A', text: 'Değiştir ve haber ver (Altın Kural 1)' },
      { id: 'B', text: 'En yakın ortak ataya koy (Altın Kural 2)' },
      { id: 'C', text: 'Sadece ihtiyacın olanı dinle (Altın Kural 3)' },
      { id: 'D', text: 'Hepsi devrede: 9 ms / 16 ms · 60 FPS + flutter test PASS!' },
    ],
    correctOptionId: 'D',
    durationSec: 60,
    analogy: {
      icon: 'lucide:trophy',
      badgeTitle: 'Operasyon Tamamlandı: NotDeposu + Consumer + Selector + flutter test',
      shortHint: 'Selector sayesinde sadece sayaç ve liste güncellenir, AramaKutusu Rebuild: 0 kalır!',
      fullExplanation:
        'NotDeposu veriyi güvenli (List.unmodifiable) biçimde MaterialApp üstünde tutar, ekle() sonunda notifyListeners() çağırır ve emülatör açmadan doğrudan flutter test ile doğrulanır.',
    },
    simulatorProblemMode: 'boss-live-feed',
    simulatorSolvedMode: 'boss-live-feed',
    simulatorCaptionProblem:
      'Durum en yakın ortak ataya taşındı, gereksiz redraw engellendi! (Turuncu: Rebuild, Yeşil: Muaf)',
    simulatorCaptionSolved:
      'Durum en yakın ortak ataya taşındı, gereksiz redraw engellendi! (Turuncu: Rebuild, Yeşil: Muaf)',
    isBossFinale: true,
  },
];
