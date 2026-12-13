import { getKeySpec } from "./layouts";
import { getTopMissedKeys } from "../lib/storage";
import type { KeyErrorStat, LayoutId } from "../types/klavye";

/**
 * Curated Turkish Top 200 high-frequency everyday words.
 * Every word uses authentic Turkish spelling and diacritics (ç, ğ, ı, ö, ş, ü).
 */
export const TR_WORDS_200: readonly string[] = [
  "bir", "ve", "bu", "da", "de", "için", "ile", "çok", "daha", "olarak",
  "gibi", "ama", "kadar", "en", "ne", "var", "değil", "bana", "her", "ben",
  "sen", "biz", "siz", "onlar", "zaman", "gün", "yıl", "insan", "yer", "iş",
  "el", "göz", "ev", "yol", "su", "söz", "şey", "dünya", "hayat", "ülke",
  "şehir", "okul", "bilgi", "kitap", "sistem", "çalışma", "hız", "doğru", "yeni", "büyük",
  "küçük", "güzel", "iyi", "kötü", "uzun", "kısa", "eski", "son", "ilk", "tek",
  "aynı", "başka", "kendi", "bütün", "tüm", "bazı", "birkaç", "hiç", "hep", "şimdi",
  "sonra", "önce", "hemen", "artık", "yine", "tekrar", "burada", "orada", "nerede", "nasıl",
  "neden", "niçin", "kim", "hangi", "kaç", "eğer", "çünkü", "fakat", "ancak", "hem",
  "veya", "ise", "bile", "sadece", "yalnız", "belki", "mutlaka", "elbette", "gerçekten", "aslında",
  "zaten", "henüz", "bugün", "yarın", "dün", "sabah", "akşam", "gece", "hafta", "ay",
  "saat", "dakika", "saniye", "yapmak", "etmek", "olmak", "gelmek", "gitmek", "görmek", "bilmek",
  "almak", "vermek", "demek", "istemek", "çalışmak", "başlamak", "bitmek", "kalmak", "geçmek", "çıkmak",
  "girmek", "bulmak", "yazmak", "okumak", "düşünmek", "anlamak", "öğrenmek", "konuşmak", "bakmak", "beklemek",
  "tutmak", "açmak", "kapamak", "yürümek", "koşmak", "durmak", "dönmek", "sürmek", "kurmak", "seçmek",
  "kullanmak", "hazırlamak", "göstermek", "taşımak", "korumak", "değiştirmek", "geliştirmek", "paylaşmak", "oluşturmak", "belirlemek",
  "açıklamak", "sağlamak", "ulaşmak", "başarmak", "denemek", "izlemek", "dinlemek", "aramak", "sormak", "söylemek",
  "anlatmak", "çizmek", "ölçmek", "saymak", "eklemek", "çıkarmak", "toplamak", "kontrol", "sonuç", "örnek",
  "hedef", "plan", "süreç", "adım", "düzen", "kural", "belge", "kayıt", "dosya", "ekran",
  "klavye", "parmak", "tuş", "metin", "kelime", "cümle", "harf", "sayı", "puan", "başarı",
];

/**
 * Additional 300 genuine Turkish words expanding the pool to 500 unique words.
 */
const TR_WORDS_EXTRA_300: readonly string[] = [
  "adalet", "ağaç", "aile", "akıl", "alan", "alışkanlık", "alt", "amaç", "anlam", "araç",
  "aralık", "araştırma", "arkadaş", "artış", "aşama", "atölye", "ayrıntı", "bağ", "bağlantı", "bahçe",
  "bakış", "barış", "basamak", "basın", "baskı", "başkan", "başlık", "başvuru", "batı", "bayrak",
  "beceri", "beden", "beklenti", "belediye", "bellek", "benzer", "beraber", "beyaz", "biçim", "bildirim",
  "bilet", "bilim", "bilişim", "bina", "birey", "birim", "birlik", "boşluk", "boyut", "bölge",
  "bölüm", "bulut", "büro", "cadde", "cam", "canlı", "cevap", "cihaz", "çaba", "çağ",
  "çalışan", "çanta", "çap", "çare", "çatı", "çay", "çerçeve", "çeşit", "çevre", "çizgi",
  "çocuk", "çoğu", "çözüm", "dağ", "daire", "dal", "dalga", "damla", "danışma", "davranış",
  "defter", "değer", "değişim", "delil", "demir", "deneme", "deneyim", "denge", "deniz", "depo",
  "derece", "ders", "destek", "detay", "devam", "devlet", "dış", "dikkat", "dil", "dilekçe",
  "dizin", "doğa", "doğrudan", "doğu", "doktor", "dolu", "donanım", "dost", "dönem", "döngü",
  "durum", "duvar", "duygu", "duyuru", "düğme", "düzey", "düşünce", "eğitim", "ekip", "ekonomi",
  "emek", "emniyet", "enerji", "engel", "erken", "eser", "eşik", "etki", "etkinlik", "evrak",
  "eylem", "fabrika", "fark", "fayda", "fikir", "fırsat", "fiyat", "form", "fotoğraf", "fuar",
  "gelecek", "gelir", "gelişim", "gemi", "genç", "genel", "geniş", "gerçek", "gerek", "giriş",
  "gökyüzü", "göl", "gölge", "görev", "görüş", "gösterge", "grup", "güç", "gündem", "güneş",
  "güven", "güvenlik", "haber", "hacim", "hafıza", "hak", "hakim", "halk", "hareket", "harita",
  "hasar", "hasta", "hata", "hava", "hayal", "hazır", "hekim", "hesap", "heyecan", "hizmet",
  "hukuk", "hücre", "ışık", "içerik", "idare", "ifade", "ihtiyaç", "iklim", "ilaç", "ileri",
  "iletişim", "ilgi", "ilke", "imza", "inceleme", "indirim", "internet", "ipucu", "irade", "isim",
  "ispat", "istek", "işaret", "işlem", "işletme", "itiraz", "izin", "izleyici", "kablo", "kabul",
  "kadın", "kağıt", "kalem", "kalite", "kalp", "kamu", "kanal", "kanıt", "kanun", "kapak",
  "kapı", "karar", "kardeş", "kare", "karşı", "kart", "kasaba", "kat", "katkı", "kavram",
  "kaynak", "kaza", "kazanç", "kenar", "kent", "kesim", "kesin", "keşif", "kıyı", "kış",
  "kıymet", "kilit", "kimlik", "kişi", "kod", "kolay", "komşu", "konu", "konuk", "konum",
  "kopya", "koruma", "koşul", "köprü", "köşe", "köy", "kredi", "kumaş", "kuram", "kuruluş",
  "kurum", "kutu", "kuvvet", "kuzey", "kültür", "küme", "küre", "kütüphane", "lamba", "liste",
  "liman", "madde", "mağaza", "mahalle", "mahkeme", "makale", "makine", "maliyet", "mantık", "marka",
  "masa", "mavi", "meclis", "medya", "mekan", "memur", "merak", "merkez", "mesafe", "mesaj",
  "meslek", "mevsim", "meydan", "meyve", "millet", "mimar", "miras", "misafir", "model", "motor",
];

export const TR_WORDS_500: readonly string[] = [...TR_WORDS_200, ...TR_WORDS_EXTRA_300];

export interface WordGeneratorOptions {
  pool: "tr-200" | "tr-500";
  wordCount: number;
  punctuation: boolean;
  numbers: boolean;
  seed?: number;
}

const SAMPLE_NUMBERS = [
  "10", "15", "20", "24", "30", "45", "50", "60", "75", "90",
  "100", "120", "180", "200", "250", "500", "1923", "1955", "2026", "%95", "%98",
];

function createRng(seed?: number): () => number {
  if (seed === undefined) return Math.random;
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function capitalizeTurkish(word: string): string {
  if (!word) return word;
  const first = word.charAt(0).toLocaleUpperCase("tr-TR");
  return first + word.slice(1);
}

export function generateTurkishWordText(options: WordGeneratorOptions): string {
  const source = options.pool === "tr-500" ? TR_WORDS_500 : TR_WORDS_200;
  const rng = createRng(options.seed);
  const total = Math.max(10, Math.min(350, options.wordCount));
  const out: string[] = [];

  let prevWord = "";
  let capitalizeNext = options.punctuation;
  let wordsSinceSentence = 0;

  for (let i = 0; i < total; i += 1) {
    // Optionally inject a number token ~12% of the time (never at very start)
    if (options.numbers && i > 0 && i < total - 1 && !capitalizeNext && rng() < 0.12) {
      const num = SAMPLE_NUMBERS[Math.floor(rng() * SAMPLE_NUMBERS.length)]!;
      out.push(num);
      prevWord = num;
      wordsSinceSentence += 1;
      continue;
    }

    let picked = source[Math.floor(rng() * source.length)]!;
    if (picked === prevWord) {
      picked = source[(Math.floor(rng() * (source.length - 1)) + 1) % source.length]!;
    }
    prevWord = picked;

    let token = capitalizeNext ? capitalizeTurkish(picked) : picked;
    capitalizeNext = false;
    wordsSinceSentence += 1;

    if (options.punctuation) {
      const isLast = i === total - 1;
      if (isLast) {
        token += ".";
      } else if (wordsSinceSentence >= 6 && rng() < 0.34) {
        const endRoll = rng();
        token += endRoll < 0.72 ? "." : endRoll < 0.88 ? "?" : "!";
        capitalizeNext = true;
        wordsSinceSentence = 0;
      } else if (wordsSinceSentence >= 3 && rng() < 0.18) {
        token += rng() < 0.78 ? "," : ";";
      }
    }

    out.push(token);
  }

  return out.join(" ");
}

export interface WeakKeyDrillResult {
  focusLabels: string[];
  usedFallback: boolean;
  text: string;
}

const FALLBACK_TURKISH_CHARS = ["ğ", "ü", "ş", "ı", "ö", "ç"];

export function buildWeakKeyDrill(
  keyStats: KeyErrorStat[],
  layout: LayoutId,
  wordCount = 32,
  seed?: number
): WeakKeyDrillResult {
  const topMissed = getTopMissedKeys(keyStats, layout, 6);
  const targetChars: string[] = [];
  const focusLabels: string[] = [];

  for (const item of topMissed) {
    const spec = getKeySpec(layout, item.keyId);
    const ch = spec?.char?.toLocaleLowerCase("tr-TR");
    if (ch && ch.trim().length === 1 && !targetChars.includes(ch)) {
      targetChars.push(ch);
      focusLabels.push(spec?.label ?? item.label);
    }
  }

  const usedFallback = targetChars.length === 0;
  const activeChars = usedFallback ? FALLBACK_TURKISH_CHARS : targetChars;
  const labels = usedFallback ? ["Ğ", "Ü", "Ş", "I", "Ö", "Ç"] : focusLabels;

  // Score every word in TR_WORDS_500 by how many weak characters it trains
  const scored = TR_WORDS_500.map((word) => {
    let score = 0;
    for (const ch of activeChars) {
      for (const wch of word) {
        if (wch === ch) score += 1;
      }
    }
    return { word, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  const candidates =
    scored.length >= 12 ? scored.slice(0, Math.min(60, scored.length)).map((s) => s.word) : [...TR_WORDS_200];

  const rng = createRng(seed);
  const words: string[] = [];
  let prev = "";

  for (let i = 0; i < wordCount; i += 1) {
    let pick = candidates[Math.floor(rng() * candidates.length)]!;
    if (pick === prev && candidates.length > 1) {
      pick = candidates[(candidates.indexOf(pick) + 1) % candidates.length]!;
    }
    prev = pick;
    words.push(pick);
  }

  return {
    focusLabels: labels,
    usedFallback,
    text: words.join(" "),
  };
}
