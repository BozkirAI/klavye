<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/brand/bozkiredu-white.png" />
    <source media="(prefers-color-scheme: light)" srcset="./public/brand/bozkiredu-black.png" />
    <img alt="BozkırEdu" src="./public/brand/bozkiredu-black.png" width="320" />
  </picture>
</p>

<h1 align="center">BozkırEdu Klavye</h1>

<p align="center">
  Türkçe F ve Q klavye hız testi, on parmak, Zabıt Kâtipliği ve kod yazma stüdyosu
</p>

<p align="center">
  <strong>Canlı Uygulama:</strong> <a href="https://klavye.bozkiredu.org">https://klavye.bozkiredu.org</a> ·
  <strong>Geliştirici:</strong> Deniz Çınar Güven (BozkırAI / BozkırEdu)
</p>

<p align="center">
  <img src="https://img.shields.io/badge/D%C3%BCzen-TR--F_(TS_2117)_%7C_TR--Q-000000?style=flat-square" alt="TR-F ve TR-Q Klavye" />
  <img src="https://img.shields.io/badge/Kelime_Havuzu-T%C3%BCrk%C3%A7e_200_%2F_500-000000?style=flat-square" alt="Türkçe 200 ve 500 Kelime" />
  <img src="https://img.shields.io/badge/PWA-%25100_%C3%87evrimd%C4%B1%C5%9F%C4%B1-000000?style=flat-square" alt="%100 Çevrimdışı PWA" />
  <img src="https://img.shields.io/badge/Ba%C5%9Flang%C4%B1%C3%A7_JS-%3C_60_kB_gzip-000000?style=flat-square" alt="Başlangıç JS 60 kB gzip altı" />
  <img src="https://img.shields.io/badge/Depolama-IndexedDB_%2B_localStorage-000000?style=flat-square" alt="IndexedDB ve localStorage" />
  <img src="https://img.shields.io/badge/Lisans-MIT-000000?style=flat-square" alt="MIT Lisansı" />
</p>

<p align="center">
  <img src="./docs/assets/demo.gif" alt="BozkırEdu Klavye canlı uygulama kaydı (960x540)" width="840" />
</p>

<p align="center">
  <img src="./docs/assets/preview.png" alt="BozkırEdu Klavye Türkçe 200/500 hız testi ekran görüntüsü (1440x900)" width="840" />
</p>

BozkırEdu Klavye, BozkırEdu ekosistemi (`bozkiredu.org` / `mtal.bozkiredu.org`) için hazırlanan ücretsiz, reklamsız, sunucusuz ve çevrimdışı çalışan bir Türkçe klavye eğitim uygulamasıdır. Hesap veya abonelik gerekmez; tüm oturum kayıtları ve tuş hata istatistikleri yalnızca kullanıcının tarayıcısında (`IndexedDB` ve `localStorage`) tutulur.

## Çalışma modları

| Mod | İçerik | Seçenekler |
| :--- | :--- | :--- |
| Hız Testi | Türkçe yaygın 200 ve 500 kelime havuzu, Zayıf Tuşlar antrenmanı | `15 / 30 / 60 sn` veya `25 / 50 / 100 kelime`, Noktalama, Rakamlar |
| On Parmak | F ve Q düzenine özel ayrı 6 kademeli ders | Temel sıra, üst ve alt sıra, büyük harf, noktalama ve rakamlar |
| Zabıt Kâtipliği | 6 resmî hukuki ve idari Türkçe sınav metni | `1 dk (60 sn)` veya `3 dk (180 sn)`, 90 net kelime baraj kontrolü |
| Kod Yazma | Python, JavaScript ve SQL dillerinde 9 kod parçası | `AltGr` operatörleri, `Tab` ile 4 boşluk girinti, görünür satır başı |
| Özel Metin | Kullanıcının yapıştırdığı ders notu, dilekçe veya kod | Tamamen tarayıcı içinde anlık WPM ve hata ölçümü |

## İçinde neler var

### Hız ölçümü, zayıf tuşlar ve tempo
- Türkçe 200 ve Türkçe 500 kelime havuzları art arda aynı kelimeyi tekrarlamadan yeni akış üretir; istenirse noktalama işaretleri ve rakamlar da eklenir.
- Zayıf Tuşlar antrenmanı, `IndexedDB` hata ısı haritasından en çok şaşırılan harfleri okuyarak o harfleri içeren gerçek Türkçe kelimelerle özel alıştırma hazırlar (henüz hata kaydı yoksa `Ğ Ü Ş I Ö Ç` odak setini kullanır).
- Tempo imleci seçildiğinde metin üzerinde kendi en iyi rekorun, Zabıt Kâtipliği baraj hızı (`35 WPM`), `60 WPM` veya `85 WPM` temposunda ikinci bir hayalet işaretçi ilerler ve anlık olarak kaç WPM önde ya da geride olduğunu gösterir.
- Her oturumun sonunda Net/Brüt WPM, CPM, doğruluk yüzdesi, tutarlılık yüzdesi ve saniye bazlı hız/hata akışını gösteren saf SVG grafik yer alır.

### Ekran klavyesi, analiz ve temalar
- Saf SVG ile çizilen 105 tuşlu gerçek Türkçe F (`TS 2117`) ve Türkçe Q ekran klavyesi; 8 parmak renk bölgesi, temel sıra çıkıntıları (F düzende `A`/`K`, Q düzende `F`/`J`), sıradaki tuş ile karşı el `Shift`/`AltGr` vurgusu ve sayı rozetli tuş hata ısı haritası içerir.
- Sanal F/Q tuş eşleme anahtarı açıldığında işletim sistemi klavye düzenini değiştirmeden fiziksel klavyeyle Türkçe F veya Q çalışılabilir.
- Harici ses dosyası kullanmadan Web Audio API ile üç farklı tuş sesi profili (`Mekanik`, `Yumuşak`, `Daktilo`) üretilir.
- Günlük gelişim grafiği saf SVG olarak çizilir; tüm geçmiş, ısı haritası ve ayarlar tek `.json` dosyasıyla dışa ve içe aktarılabilir.
- `mtal.bozkiredu.org` ile uyumlu 10 BozkırEdu teması bulunur: 4 aydınlık (`Beyaz / Siyah`, `Sıcak Kâğıt`, `Sütlü Kahve`, `Grafit Stüdyo`) ve 6 koyu (`Siyah / Beyaz`, `Gece Mürekkebi`, `Bilişim Atölyesi`, `Kuzey Mavisi`, `Çam Atölyesi`, `Gece Kehribarı`).

## Klavye kısayolları

- `Tab` ardından `Enter`: Elleri klavyeden kaldırmadan yeni kelime karışımına veya sonraki alıştırmaya geçer.
- `Esc`: Aktif oturumu sıfırlar ve yazma alanına odaklanır.
- `Backspace`: Önceki karaktere geri döner.
- `Tab` (Kod Yazma modunda): Satır başındaki girintide tek basışta 4 boşluğa kadar ilerler.

## Kurulum ve komutlar

```bash
# Bağımlılıkları kur
npm install

# Geliştirme sunucusunu başlat
npm run dev

# TypeScript tür denetimi
npm run typecheck

# Vitest birim testleri (19 test)
npm test

# Üretim derlemesi (dist/)
npm run build

# Başlangıç JS (< 60 kB gzip) ve CSS bütçe kontrolü
npm run check:budget

# Playwright sıfır konsol hatası doğrulaması ve demo.gif kaydı
npm run verify:e2e

# Üretim derlemesini yerelde önizle
npm run preview
```

## Proje yapısı

```text
├── docs/assets/              # 960x540 uygulama tanıtım kaydı (demo.gif)
├── public/
│   ├── brand/                # BozkırEdu logoları, SVG/PNG ikonlar ve OG görseli
│   ├── _headers              # Cloudflare Pages güvenlik ve önbellek başlıkları
│   ├── manifest.webmanifest  # PWA manifest dosyası
│   ├── robots.txt            # Arama motoru tarama kuralları
│   ├── sitemap.xml           # klavye.bozkiredu.org site haritası
│   └── sw.js                 # Çevrimdışı Service Worker
├── scripts/
│   ├── check-budget.mjs      # Başlangıç JS/CSS gzip bütçe doğrulayıcısı
│   └── verify-and-record.mjs # Playwright doğrulama ve demo.gif kayıt betiği
├── src/
│   ├── components/           # Saf SVG klavye, günlük ve oturum içi SVG grafikleri, ayarlar penceresi
│   ├── data/                 # TS 2117 F/Q düzenleri, Türkçe 200/500 kelimeler, dersler, sınavlar, kod parçaları
│   ├── lib/                  # Yazma motoru, tempo/tutarlılık, IndexedDB/localStorage, Web Audio, temalar
│   ├── types/                # TypeScript veri tipleri
│   ├── app.ts                # Ana stüdyo denetleyicisi
│   ├── main.ts               # Başlangıç ve Service Worker kaydı
│   └── styles.css            # BozkırEdu tasarım tokenları ve düzen stilleri
├── tests/                    # Vitest birim testleri (düzenler, kelimeler, motor, depolama)
├── index.html                # Boot perdesi, OG ve JSON-LD meta verileri
└── LICENSE                   # MIT Lisansı
```

## Gizlilik ve lisans

Uygulamada takip çerezi, reklam ağı veya uzak sunucu bulunmaz. Tüm kullanıcı verisi yalnızca kendi tarayıcında saklanır.

Kaynak kod [MIT Lisansı](./LICENSE) (`Copyright (c) 2026 Deniz Çınar Güven (BozkırAI / BozkırEdu)`) altında dağıtılır.
