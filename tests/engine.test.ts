import { describe, expect, it } from "vitest";
import { TypingEngine, normalizePracticeText } from "../src/lib/engine";

describe("TypingEngine", () => {
  it("WPM, CPM, doğruluk ve hata sayısını deterministik hesaplar", () => {
    const text = "kalem elma"; // 10 chars = 2 standard words
    const engine = new TypingEngine(text, "tr-f", null);
    let now = 1000;

    // Type 9 chars correctly, 1 wrong, then finish in exactly 12 seconds (0.2 min)
    for (let i = 0; i < text.length; i += 1) {
      const ch = i === 3 ? "x" : text[i]!;
      engine.inputChar(ch, now);
      now += i === text.length - 1 ? 0 : 1333.333333;
    }

    expect(engine.isFinished).toBe(true);
    const metrics = engine.getMetrics(now);
    expect(metrics.correctChars).toBe(9);
    expect(metrics.errors).toBe(1);
    expect(metrics.accuracy).toBe(90);
    // 9 correct chars in 0.2 min -> 45 CPM, 9 WPM
    expect(metrics.cpm).toBe(45);
    expect(metrics.wpm).toBe(9);
    // "kalem" had 1 error, "elma" was completely correct -> 1 correct word
    expect(metrics.correctWords).toBe(1);
    // Key error recorded for expected char 'e' (KeyD on TR-F)
    expect(engine.keyErrors["KeyD"]).toBe(1);
  });

  it("Backspace ile geri alınarak doğru karakter yazılabilir", () => {
    const engine = new TypingEngine("ak", "tr-f");
    engine.inputChar("x", 1000);
    expect(engine.states[0]).toBe("wrong");
    expect(engine.errors).toBe(1);

    const back = engine.backspace();
    expect(back.accepted).toBe(true);
    expect(engine.cursor).toBe(0);
    expect(engine.states[0]).toBe("pending");

    engine.inputChar("a", 1500);
    engine.inputChar("k", 2000);
    expect(engine.isFinished).toBe(true);
    expect(engine.states).toEqual(["correct", "correct"]);
  });

  it("süreli Zabıt Kâtipliği oturumunda kalan süreyi sınırlar", () => {
    const engine = new TypingEngine("belirli gün ve saatte celse açıldı", "tr-f", 60);
    engine.inputChar("b", 10_000);
    const mid = engine.getMetrics(35_000);
    expect(mid.remainingSec).toBe(35);
    expect(mid.progressPercent).toBe(42);

    engine.finishByTimer(70_000);
    expect(engine.isFinished).toBe(true);
    const end = engine.getMetrics(75_000);
    expect(end.remainingSec).toBe(0);
    expect(end.elapsedSec).toBe(60);
  });

  it("metin normalizasyonu satır sonlarını moduna göre düzenler", () => {
    expect(normalizePracticeText("  merhaba   dünya \r\n test  ", false)).toBe("merhaba dünya test");
    expect(normalizePracticeText("def f():  \r\n\treturn 1  ", true)).toBe("def f():\n  return 1");
  });
});
