import type {
  CodeLanguage,
  CodeSnippetSpec,
  ExamTextSpec,
  LayoutId,
  LessonSpec,
} from "../types/klavye";

export const LESSONS: LessonSpec[] = [
  // ======================== TÜRKÇE F KLAVYE DERSLERİ ========================
  {
    id: "f-01-temel",
    layout: "tr-f",
    stage: "home",
    stageLabel: "Temel Sıra",
    order: 1,
    title: "Temel Sıra: U İ E A — K M L Y",
    focusKeys: ["u", "i", "e", "a", "k", "m", "l", "y"],
    targetWpm: 25,
    targetAccuracy: 94,
    text: "ak al el il ul am em im um ay ey iy uy aka ala ela ila ula ama ema ima kal kel kil kul mal mel mil mul yak yek yik yuk kale elma ikili yaka kaya maya kule aile yemek kalem ilkeli ufak değil alaka akıllı emlak yemeklik ayakkabı",
  },
  {
    id: "f-02-temel-tam",
    layout: "tr-f",
    stage: "home",
    stageLabel: "Temel Sıra",
    order: 2,
    title: "Temel Sıra Genişletme: Ü T Ş",
    focusKeys: ["ü", "t", "ş"],
    targetWpm: 30,
    targetAccuracy: 95,
    text: "at et it ut üt aş eş iş uş üş taş tek tik tül tüylü ütü şaka şema şule tatil tüketim iletişim kalite eşya taşıt yetki şekil şükür işletme üretmek tüketmek kütle yüklem yatay eşlik yetkili şefkatli tümel",
  },
  {
    id: "f-03-ust-sira",
    layout: "tr-f",
    stage: "top-bottom",
    stageLabel: "Üst ve Alt Sıra",
    order: 3,
    title: "Üst Sıra: F G Ğ I O D R N H P",
    focusKeys: ["f", "g", "ğ", "ı", "o", "d", "r", "n", "h", "p"],
    targetWpm: 35,
    targetAccuracy: 95,
    text: "fark gün dağ ırmak okul dere nehir hedef plan program doğa radar haber rapor değer fikir görev oran durum tarih fırtına parmak eğitim öğrenme rehber doğrudan hızlanan parmaklar düzenli tekrar ile güçlenir",
  },
  {
    id: "f-04-alt-sira",
    layout: "tr-f",
    stage: "top-bottom",
    stageLabel: "Üst ve Alt Sıra",
    order: 4,
    title: "Alt Sıra: J Ö V C Ç Z S B",
    focusKeys: ["j", "ö", "v", "c", "ç", "z", "s", "b"],
    targetWpm: 40,
    targetAccuracy: 95,
    text: "jüri örnek veri cihaz çözüm zaman sistem bilgi çözümleme çerçeve beceri hız sabır özen vicdan çizgi sesli belge başvuru zabıt sözleşme vazife çözüm odaklı düzenli çalışma her gün küçük ama kalıcı bir fark oluşturur",
  },
  {
    id: "f-05-noktalama",
    layout: "tr-f",
    stage: "punctuation",
    stageLabel: "Noktalama ve Rakamlar",
    order: 5,
    title: "Büyük Harf ve Noktalama İşaretleri",
    focusKeys: [".", ",", ":", ";", "?", "!", "Shift"],
    targetWpm: 45,
    targetAccuracy: 96,
    text: "Türkiye'de F klavye, 1955 yılında Türkçe harf sıklığına göre tasarlandı. Amaç basittir: elleri yormadan dengeli, hızlı ve hatasız yazmak. Soru şu: günde on beş dakika düzenli çalışmak yeterli mi? Evet; kısa ama kesintisiz alıştırmalar kas hafızasını hızla pekiştirir!",
  },
  {
    id: "f-06-rakamlar",
    layout: "tr-f",
    stage: "punctuation",
    stageLabel: "Noktalama ve Rakamlar",
    order: 6,
    title: "Rakamlar, Tarihler ve Resmî Biçimler",
    focusKeys: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "/", "-"],
    targetWpm: 48,
    targetAccuracy: 96,
    text: "12.04.2026 tarihli ve 2026/148 sayılı tutanakta 3 dakika içinde en az 90 net kelime yazılması gerektiği belirtildi. Dosya no: 2026-845, karar sırası: 79/102. Toplam 1.450 karakter ve %98 doğruluk oranı hedef olarak kaydedildi.",
  },

  // ======================== TÜRKÇE Q KLAVYE DERSLERİ ========================
  {
    id: "q-01-temel",
    layout: "tr-q",
    stage: "home",
    stageLabel: "Temel Sıra",
    order: 1,
    title: "Temel Sıra: A S D F — J K L Ş",
    focusKeys: ["a", "s", "d", "f", "j", "k", "l", "ş"],
    targetWpm: 25,
    targetAccuracy: 94,
    text: "as ad af ak al aş da sa fa ka la şa ada asa ala aka aşa fasa kasa masa değil kafa şaka sakal sandal falaka şafak dalga değil dalda kalas salkım değil sakla akşa şaşak dakka kalkış şaşkal laf salatası saf kalas",
  },
  {
    id: "q-02-temel-tam",
    layout: "tr-q",
    stage: "home",
    stageLabel: "Temel Sıra",
    order: 2,
    title: "Temel Sıra Genişletme: G H İ",
    focusKeys: ["g", "h", "i"],
    targetWpm: 30,
    targetAccuracy: 95,
    text: "gaga hala dahi saha gali haki şahsi dahi işgal sahil hikaye değil hilal dahi gişi gala şahika galiba hafif ihale dahili işgalci şahsi hakiki sahil kasaba değil hisse sahaflık gidiş geliş",
  },
  {
    id: "q-03-ust-sira",
    layout: "tr-q",
    stage: "top-bottom",
    stageLabel: "Üst ve Alt Sıra",
    order: 3,
    title: "Üst Sıra: Q W E R T Y U I O P Ğ Ü",
    focusKeys: ["q", "w", "e", "r", "t", "y", "u", "ı", "o", "p", "ğ", "ü"],
    targetWpm: 35,
    targetAccuracy: 95,
    text: "ertesi gün yağmur durdu, toprak taze koku yaydı. öğrenci günlük tekrar programını düzenli uygulayınca parmak geçişleri akıcı hale geldi. eğitim, üretim, rapor, değer ve doğru tempo birlikte gelişir",
  },
  {
    id: "q-04-alt-sira",
    layout: "tr-q",
    stage: "top-bottom",
    stageLabel: "Üst ve Alt Sıra",
    order: 4,
    title: "Alt Sıra: Z X C V B N M Ö Ç",
    focusKeys: ["z", "x", "c", "v", "b", "n", "m", "ö", "ç"],
    targetWpm: 40,
    targetAccuracy: 95,
    text: "zaman verimli kullanıldığında zor görünen beceriler kısa sürede alışkanlığa dönüşür. cihaz, çözüm, belge, çerçeve, sözcük, örnek ve biçim kelimelerini bakmadan yazmak doğruluğu belirgin biçimde artırır",
  },
  {
    id: "q-05-noktalama",
    layout: "tr-q",
    stage: "punctuation",
    stageLabel: "Noktalama ve Rakamlar",
    order: 5,
    title: "Büyük Harf ve Noktalama İşaretleri",
    focusKeys: [".", ",", ":", ";", "?", "!", "Shift"],
    targetWpm: 45,
    targetAccuracy: 96,
    text: "On parmak yazarken hızdan önce ritim gelir: önce doğru tuşa bas, hız zamanla kendiliğinden artar. Peki, ekrana bakarken klavyeye hiç bakmamak mümkün mü? Evet; işaret parmaklarını F ve J çıkıntılarına yerleştirmen yeterli!",
  },
  {
    id: "q-06-rakamlar",
    layout: "tr-q",
    stage: "punctuation",
    stageLabel: "Noktalama ve Rakamlar",
    order: 6,
    title: "Rakamlar, Tarihler ve Resmî Biçimler",
    focusKeys: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "/", "-"],
    targetWpm: 48,
    targetAccuracy: 96,
    text: "2026 yılı 1. dönem uygulama sınavında 180 saniye içinde 90 doğru kelime barajı uygulanır. Belge kodu: TR-2026/409, kayıt numarası: 58317. Hedef hız 65 WPM ve en az %97 isabet oranıdır.",
  },
];

export const ZABIT_EXAMS: ExamTextSpec[] = [
  {
    id: "zabit-durusma",
    title: "Duruşma Tutanağı ve Usul Metni",
    category: "Adli Yargı",
    text: "Belirli gün ve saatte celse açıldı. Davacı vekili ile davalı vekilinin duruşma salonunda hazır oldukları görüldü, açık yargılamaya devam olundu. Dosya içerisinde bulunan bilirkişi ek raporunun taraflara usulüne uygun biçimde tebliğ edildiği, davacı tarafın rapora karşı beyan dilekçesini süresi içerisinde sunduğu anlaşıldı. Davacı vekilinden soruldu: önceki yazılı beyanlarımızı ve dava dilekçemizdeki taleplerimizi aynen tekrar ederiz, bilirkişi raporundaki hesaplamalar dosya kapsamındaki belgelerle örtüşmektedir, davanın kabulüne karar verilmesini talep ederiz dedi. Davalı vekilinden soruldu: rapordaki tespitlere süresi içinde itirazlarımızı bildirdik, eksik incelemeye dayalı bu rapor hükme esas alınamaz, yeni bir bilirkişi heyetinden rapor alınmasını ve haksız davanın reddini talep ederiz dedi. Dosya incelendi, tarafların tüm delilleri toplandığından tahkikatın sona erdiği taraflara bildirildi. Sözlü yargılama aşamasına geçilerek son sözleri soruldu, taraflar önceki beyanlarını tekrar ettiklerini bildirdi. Gereği düşünüldü: toplanan deliller, tanık beyanları ve dosya kapsamına göre davanın kısmen kabulüne, yargılama giderlerinin haklılık oranına göre paylaştırılmasına, gerekçeli kararın tebliğinden itibaren iki hafta içinde istinaf kanun yolu açık olmak üzere karar verildi.",
  },
  {
    id: "zabit-resmi-yazisma",
    title: "Resmî Yazışma Usul ve Esasları",
    category: "İdari Mevzuat",
    text: "Resmî yazışmalarda dil bilgisi kurallarına özen gösterilmesi, açık ve anlaşılır bir üslup kullanılması temel ilkedir. Elektronik ortamda hazırlanan belgeler güvenli elektronik imza ile imzalanır ve kayıt numarası verilerek ilgili birimlere iletilir. Belgenin üst bölümünde kurum adı, sayı, konu ve tarih bilgileri belirlenen hizalama düzenine uygun olarak yer alır. Sayı bölümünde birim tanımlama kodu, standart dosya planı kodu ve kayıt sıra numarası aralarına kısa çizgi konularak yazılır. Konu satırı, belgenin içeriğini tek bakışta özetleyecek biçimde kısa ve net ifadelerden oluşmalıdır. İlgi gösterilen önceki yazılar tarih sırasına göre alfabetik harflerle sıralanır. Metin bölümünde gereksiz tekrarlara yer verilmez, talep veya bildirim doğrudan belirtilir. Alt bilgi alanında kurumun iletişim bilgileri, elektronik ağ adresi ve bilgi alınacak görevlinin adı ile unvanı bulunur. Ekler birden fazla ise numaralandırılarak listelenir ve dağıtım bölümünde gereği ile bilgi ayrımı açıkça gösterilir. Süreli yazışmalarda son işlem tarihi metin içinde belirgin biçimde ifade edilir.",
  },
  {
    id: "zabit-tebligat",
    title: "Tebligat ve Sürelerin Hesaplanması",
    category: "Usul Hukuku",
    text: "Yargı mercilerince çıkarılan tebligatların muhatabına zamanında ve geçerli biçimde ulaştırılması adil yargılanma hakkının temel güvencelerinden biridir. Elektronik tebligat adresine sahip gerçek ve tüzel kişilere bildirimler elektronik yolla yapılır ve belge muhatabın elektronik adresine ulaştığı tarihi izleyen beşinci günün sonunda tebliğ edilmiş sayılır. Fiziki tebligatta muhatap adresinde bulunamazsa durum tutanakla tespit edilerek evrak mahalle muhtarına teslim edilir ve kapıya ihbarname yapıştırılır. Hukuk muhakemelerinde gün olarak belirlenen süreler tebliğ tarihini izleyen günden itibaren işlemeye başlar. Hafta veya ay olarak belirlenen süreler ise başladığı güne karşılık gelen son hafta veya ayın aynı gününde mesai saati bitiminde sona erer. Sürenin son günü resmî tatil gününe rastlarsa süre tatili izleyen ilk iş gününün çalışma saati sonunda biter. Süresi içinde yapılmayan itiraz ve başvurular hak kaybına yol açabileceğinden zabıt kayıtlarında tarih ve saat bilgilerinin eksiksiz işlenmesi büyük önem taşır.",
  },
  {
    id: "zabit-bilirkisi",
    title: "Bilirkişi İnceleme ve Rapor Süreci",
    category: "Yargılama",
    text: "Çözümü hukuk dışında özel veya teknik bilgi gerektiren hallerde mahkeme taraflardan birinin talebi üzerine ya da kendiliğinden bilirkişi incelemesine karar verebilir. Bilirkişi görevlendirilirken uyuşmazlığın niteliği, incelemenin kapsamı ve cevaplanması istenen sorular ara kararda açıkça sıralanır. Bilirkişi kendisine verilen dosya ve ekleri özenle inceleyerek tarafsız biçimde teknik tespitlerini gerekçelendirir. Hukuki nitelendirme ve nihai değerlendirme yalnızca hakime ait olduğundan rapor yalnızca bilimsel verilere, ölçüm sonuçlarına ve somut belgelere dayanmalıdır. İnceleme sırasında keşif yapılması gerekiyorsa belirlenen gün ve saatte tarafların katılımıyla yerinde tespit gerçekleştirilir. Hazırlanan rapor belirlenen süre içinde mahkeme kalemine teslim edilir ve taraflara tebliğ edilir. Taraflar tebliğ tarihinden itibaren iki hafta içinde raporda eksik gördükleri hususların tamamlanmasını veya belirsiz noktaların açıklığa kavuşturulmasını yazılı olarak isteyebilir. Mahkeme gerekli gördüğü takdirde ek rapor alınmasına veya yeni bir bilirkişi kurulu oluşturulmasına hükmedebilir.",
  },
  {
    id: "zabit-idari-dava",
    title: "İdari Yargı Başvuru ve İnceleme Metni",
    category: "İdare Hukuku",
    text: "İdari işlemler hakkında yetki, şekil, sebep, konu ve maksat yönlerinden biri ile hukuka aykırı olduklarından dolayı menfaatleri ihlal edilenler tarafından iptal davası açılabilir. İdari eylem ve işlemlerden dolayı kişisel hakları doğrudan zarar görenler ise tam yargı davası yoluyla uğradıkları zararın giderilmesini talep edebilir. Dava dilekçelerinde tarafların kimlik ve adres bilgileri, dava konusu işlemin tarih ve sayısı, tebliğ günü, olayların özeti ve hukuki dayanaklar açıkça yazılır. Dilekçeler ilk inceleme aşamasında görev, yetki, idari merci tecavüzü, ehliyet ve süre aşımı bakımından sırasıyla denetlenir. İlk incelemede eksiklik bulunmaması halinde dilekçe ve eklerinin birer örneği davalı idareye gönderilerek otuz gün içinde savunma vermesi istenir. Savunma dilekçesinin davacıya tebliğinin ardından dosya tekemmül eder ve kurul halinde veya tek hakimle esastan karara bağlanır. Tüm aşamalar elektronik yargı sistemi üzerinden düzenli kayıt altına alınır ve tarafların erişimine sunulur.",
  },
  {
    id: "zabit-anayasa-egitim",
    title: "Bilgi Güvenliği ve Kamu Hizmeti İlkeleri",
    category: "Genel Kültür",
    text: "Kamu kurumlarında yürütülen dijital dönüşüm çalışmaları belge akışını hızlandırırken bilgi güvenliği sorumluluğunu da artırır. Kişisel verilerin korunması kapsamında yurttaşlara ait kimlik, adres ve dosya bilgileri yalnızca yetkili personel tarafından görev sınırları içinde görüntülenir. Güçlü parola kullanımı, iki aşamalı doğrulama ve düzenli yedekleme politikaları sistem sürekliliğinin temel parçalarıdır. Görev sırasında kullanılan bilgisayarların oturumları masa başından ayrılırken mutlaka kilitlenir ve harici depolama aygıtları kurum politikasına uygun biçimde denetlenir. Doğru ve hızlı klavye kullanımı, yoğun iş yükü altında bile belgelerin zamanında, hatasız ve okunaklı biçimde hazırlanmasını sağlar. Bu nedenle her memur adayının hem imla kurallarına hem de on parmak yazım tekniğine hakim olması hizmet kalitesini doğrudan yükseltir.",
  },
];

export const CODE_SNIPPETS: CodeSnippetSpec[] = [
  // Python
  {
    id: "py-binary-search",
    language: "python",
    title: "İkili Arama (Binary Search)",
    summary: "Sıralı listede O(log n) arama fonksiyonu",
    text: `def ikili_arama(liste: list[int], hedef: int) -> int:
    sol = 0
    sag = len(liste) - 1
    while sol <= sag:
        orta = (sol + sag) // 2
        if liste[orta] == hedef:
            return orta
        if liste[orta] < hedef:
            sol = orta + 1
        else:
            sag = orta - 1
    return -1`,
  },
  {
    id: "py-word-freq",
    language: "python",
    title: "Kelime Sıklık Sayacı",
    summary: "Metindeki en sık geçen kelimeleri sözlükle toplama",
    text: `def kelime_sikligi(metin: str) -> dict[str, int]:
    sayac: dict[str, int] = {}
    for parca in metin.lower().split():
        temiz = parca.strip(".,;:!?")
        if temiz:
            sayac[temiz] = sayac.get(temiz, 0) + 1
    return dict(sorted(sayac.items(), key=lambda x: -x[1]))`,
  },
  {
    id: "py-grade-avg",
    language: "python",
    title: "Öğrenci Not Ortalaması",
    summary: "Sınıf bazlı başarı durumunu hesaplayan yardımcı",
    text: `def basari_durumu(notlar: list[float]) -> tuple[float, str]:
    if not notlar:
        return 0.0, "Eksik"
    ort = round(sum(notlar) / len(notlar), 2)
    etiket = "Gecti" if ort >= 50.0 else "Kaldi"
    return ort, etiket`,
  },

  // JavaScript
  {
    id: "js-debounce",
    language: "javascript",
    title: "Debounce Yardımcı Fonksiyonu",
    summary: "Ardışık olayları gecikmeyle tek çağrıda birleştirme",
    text: `export function debounce(fn, delayMs = 200) {
  let timerId = null;
  return (...args) => {
    if (timerId !== null) clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = null;
      fn(...args);
    }, delayMs);
  };
}`,
  },
  {
    id: "js-wpm-calc",
    language: "javascript",
    title: "Anlık WPM ve Doğruluk Hesabı",
    summary: "Net kelime hızı ve isabet oranı fonksiyonu",
    text: `export function calculateStats(correct, total, elapsedSec) {
  const minutes = Math.max(elapsedSec / 60, 1 / 60);
  const wpm = Math.round((correct / 5) / minutes);
  const cpm = Math.round(correct / minutes);
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 100;
  return { wpm, cpm, accuracy };
}`,
  },
  {
    id: "js-group-by",
    language: "javascript",
    title: "Kayıtları Güne Göre Gruplama",
    summary: "Array.reduce ile oturum listesini günlük özetleme",
    text: `export function groupSessionsByDay(sessions) {
  return sessions.reduce((acc, item) => {
    const bucket = acc[item.dayKey] ?? [];
    bucket.push(item);
    acc[item.dayKey] = bucket;
    return acc;
  }, {});
}`,
  },

  // SQL
  {
    id: "sql-join-report",
    language: "sql",
    title: "Bölüm Bazlı Öğrenci Raporu",
    summary: "INNER JOIN, GROUP BY ve HAVING sorgusu",
    text: `SELECT b.bolum_adi,
       COUNT(o.id) AS ogrenci_sayisi,
       ROUND(AVG(n.puan), 2) AS ortalama_puan
FROM ogrenciler o
INNER JOIN bolumler b ON b.id = o.bolum_id
INNER JOIN notlar n ON n.ogrenci_id = o.id
WHERE n.donem = '2026-1'
GROUP BY b.bolum_adi
HAVING COUNT(o.id) >= 10
ORDER BY ortalama_puan DESC;`,
  },
  {
    id: "sql-window-rank",
    language: "sql",
    title: "Pencere Fonksiyonu ile Sıralama",
    summary: "Her sınav kategorisinde en yüksek hızı listeleme",
    text: `SELECT kullanici_id,
       klavye_duzeni,
       net_wpm,
       RANK() OVER (
         PARTITION BY klavye_duzeni
         ORDER BY net_wpm DESC
       ) AS sira
FROM sinav_oturumlari
WHERE dogruluk >= 95
LIMIT 20;`,
  },
  {
    id: "sql-create-index",
    language: "sql",
    title: "Tablo ve Bileşik İndeks Tanımı",
    summary: "Kısıtlı tablo şeması ve sorgu hızlandırma indeksi",
    text: `CREATE TABLE klavye_oturumlari (
  id TEXT PRIMARY KEY,
  duzen TEXT NOT NULL CHECK (duzen IN ('tr-f', 'tr-q')),
  net_wpm INTEGER NOT NULL,
  dogruluk INTEGER NOT NULL,
  olusturma_tarihi TEXT NOT NULL
);

CREATE INDEX idx_oturum_tarih
  ON klavye_oturumlari (duzen, olusturma_tarihi DESC);`,
  },
];

export const DEFAULT_CUSTOM_TEXT =
  "Kendi ders notunu, dilekçe örneğini veya kod bloğunu buraya yapıştırarak anında hız ve doğruluk çalışması yapabilirsin. Verin yalnızca bu tarayıcıda işlenir.";

export function getLessonsForLayout(layout: LayoutId): LessonSpec[] {
  return LESSONS.filter((l) => l.layout === layout).sort((a, b) => a.order - b.order);
}

export function getSnippetsForLanguage(language: CodeLanguage): CodeSnippetSpec[] {
  return CODE_SNIPPETS.filter((s) => s.language === language);
}
