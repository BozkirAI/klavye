<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/brand/bozkiredu-white.png" />
    <source media="(prefers-color-scheme: light)" srcset="./public/brand/bozkiredu-black.png" />
    <img alt="BozkırEdu" src="./public/brand/bozkiredu-black.png" width="320" />
  </picture>
</p>
<h1 align="center">BozkırEdu Klavye</h1>

<p align="center">
  Türkçe F ve Q klavye on parmak, Zabıt Kâtipliği ve kod yazma hız stüdyosu
</p>

<p align="center">
  <strong>Canlı Uygulama:</strong> <a href="https://klavye.bozkiredu.org">https://klavye.bozkiredu.org</a> ·
  <strong>Geliştirici:</strong> Deniz Çınar Güven (BozkırAI / BozkırEdu)
</p>

<p align="center">
  <img src="https://img.shields.io/badge/D%C3%BCzen-TR--F_(TS_2117)_%7C_TR--Q-000000?style=flat-square" alt="TR-F ve TR-Q Klavye" />
  <img src="https://img.shields.io/badge/PWA-%25100_%C3%87evrimd%C4%B1%C5%9F%C4%B1-000000?style=flat-square" alt="%100 Çevrimdışı PWA" />
  <img src="https://img.shields.io/badge/Ba%C5%9Flang%C4%B1%C3%A7_JS-%3C_60_kB_gzip-000000?style=flat-square" alt="Başlangıç JS 60 kB gzip altı" />
  <img src="https://img.shields.io/badge/Depolama-IndexedDB_%2B_localStorage-000000?style=flat-square" alt="IndexedDB ve localStorage" />
  <img src="https://img.shields.io/badge/Lisans-MIT-000000?style=flat-square" alt="MIT Lisansı" />
</p>

<p align="center">
  <img src="./docs/assets/demo.gif" alt="BozkırEdu Klavye canlı uygulama kaydı (960x540)" width="840" />
</p>

BozkırEdu Klavye, BozkırEdu ekosistemi (`bozkiredu.org` / `mtal.bozkiredu.org`) için hazırlanan ücretsiz, reklamsız, sunucusuz ve çevrimdışı çalışan bir Türkçe klavye eğitim uygulamasıdır. Hesap veya abonelik gerekmez; tüm oturum kayıtları ve tuş hata istatistikleri yalnızca kullanıcının tarayıcısında (`IndexedDB` ve `localStorage`) tutulur.

## Özellikler

- **Türkçe yaygın 200 ve 500 kelime hız testi:** `15 / 30 / 60 sn` süreli veya `25 / 50 / 100 kelime` adet bazlı serbest hız ölçümü, isteğe bağlı noktalama ve rakam ekleme, elleri klavyeden kaldırmadan `Tab + Enter` ile anında yeni karışım.
- **Zayıf tuş antrenmanı:** IndexedDB üzerindeki hata ısı haritasından en çok şaşırılan tuşları okuyup o harfleri içeren gerçek Türkçe kelimelerle otomatik alıştırma üretme.
- **Tempo imleci ve saniye bazlı sonuç grafiği:** Kendi rekorun, Zabıt Kâtipliği baraj hızı (`35 WPM`), `60 WPM` veya `85 WPM` temposunda ilerleyen hayalet imleç; oturum sonunda tutarlılık yüzdesi ve saf SVG saniye bazlı hız/hata akış grafiği.
- **Gerçek Türkçe F (TS 2117) ve Q ekran klavyesi:** Saf SVG ile çizilen canlı klavye haritası, 8 parmak renk bölgesi, temel sıra çıkıntıları (F düzende `A`/`K`, Q düzende `F`/`J`), sıradaki tuş ve Shift vurgusu, isteğe bağlı Sanal F/Q tuş eşleme ve sayı rozetli tuş hata ısı haritası.
- **Kademeli on parmak dersleri:** Hem F hem Q düzeni için ayrı hazırlanmış temel sıra, üst ve alt sıra, büyük harf, noktalama ve rakam dersleri.
- **Zabıt Kâtipliği sınav modu:** 1 dakikalık (60 sn) veya 3 dakikalık (180 sn) süreli resmî metin provası ve Adalet Bakanlığı 90 net kelime baraj kontrolü.
- **Kod yazma hızı modu:** Python, JavaScript ve SQL dillerinde gerçek kod bloklarıyla sembol, `AltGr` operatörleri ve `Tab` girinti alıştırmaları.
- **Özel metin modu:** Ders notunu, dilekçe taslağını veya kendi kod parçanı yapıştırarak doğrudan çalışma imkânı.
- **Canlı ölçüm ve hafif Web Audio sesi:** Anlık WPM, CPM, doğruluk yüzdesi, hata sayacı ve harici ses dosyası kullanmadan Web Audio API ile üretilen üç farklı tuş sesi profili (`Mekanik`, `Yumuşak`, `Daktilo`).
- **Günlük gelişim grafiği ve tek dosya yedekleme:** Saf SVG günlük WPM/doğruluk grafiği, en çok hata yapılan tuşlar listesi ve tüm kayıtları tek `.json` dosyasıyla dışa/içe aktarma.
- **10 BozkırEdu teması:** `mtal.bozkiredu.org` ile uyumlu 4 aydınlık (`Beyaz / Siyah`, `Sıcak Kâğıt`, `Sütlü Kahve`, `Grafit Stüdyo`) ve 6 koyu (`Siyah / Beyaz`, `Gece Mürekkebi`, `Bilişim Atölyesi`, `Kuzey Mavisi`, `Çam Atölyesi`, `Gece Kehribarı`) tema.

## Kurulum ve komutlar

```bash
# Bağımlılıkları kur
npm install

# Geliştirme sunucusunu başlat
npm run dev

# TypeScript tür denetimi
npm run typecheck

# Vitest birim testleri
npm test

# Üretim derlemesi (dist/)
npm run build

# Başlangıç JS (< 60 kB gzip) ve CSS bütçe kontrolü
npm run check:budget

# Üretim derlemesini yerelde önizle
npm run preview
```

## Proje yapısı

```text
├── docs/assets/              # 960x540 uygulama tanıtım kaydı (demo.gif)
├── public/
│   ├── brand/                # SVG/PNG uygulama ikonları ve OG kapak görseli
│   ├── _headers              # Cloudflare Pages güvenlik ve önbellek başlıkları
│   ├── manifest.webmanifest  # PWA manifest dosyası
│   ├── robots.txt            # Arama motoru tarama kuralları
│   ├── sitemap.xml           # klavye.bozkiredu.org site haritası
│   └── sw.js                 # Çevrimdışı Service Worker
├── scripts/
│   ├── check-budget.mjs      # Başlangıç JS/CSS gzip bütçe doğrulayıcısı
│   └── verify-and-record.mjs # Playwright doğrulama ve demo.gif kayıt betiği
├── src/
│   ├── components/           # Saf SVG klavye, günlük gelişim grafiği, ayarlar penceresi
│   ├── data/                 # TS 2117 F ve Q klavye haritaları, dersler, sınavlar, kod parçaları
│   ├── lib/                  # Yazma motoru, IndexedDB/localStorage depolama, Web Audio, temalar
│   ├── types/                # TypeScript veri tipleri
│   ├── app.ts                # Ana stüdyo denetleyicisi
│   ├── main.ts               # Başlangıç ve Service Worker kaydı
│   └── styles.css            # BozkırEdu tasarım tokenları ve düzen stilleri
├── tests/                    # Vitest birim testleri (düzenler, motor, depolama)
├── index.html                # Boot perdesi, OG ve JSON-LD meta verileri
└── LICENSE                   # MIT Lisansı
```

## Gizlilik ve lisans

Uygulamada takip çerezi, reklam ağı veya uzak sunucu bulunmaz. Tüm kullanıcı verisi cihazda kalır.

Kaynak kod [MIT Lisansı](./LICENSE) (`Copyright (c) 2026 Deniz Çınar Güven (BozkırAI / BozkırEdu)`) altında sunulur.
