import { describe, expect, it } from "vitest";
import { findKeyForChar } from "../src/data/layouts";
import {
  TR_WORDS_200,
  TR_WORDS_500,
  buildWeakKeyDrill,
  generateTurkishWordText,
} from "../src/data/words";
import { computeConsistency, getPacerCharIndex } from "../src/lib/engine";
import type { KeyErrorStat } from "../src/types/klavye";

describe("Türkçe 200 / 500 kelime havuzları ve zayıf tuş antrenmanı", () => {
  it("TR_WORDS_200 tam 200, TR_WORDS_500 tam 500 benzersiz Türkçe kelime içerir", () => {
    expect(TR_WORDS_200.length).toBe(200);
    expect(new Set(TR_WORDS_200).size).toBe(200);

    expect(TR_WORDS_500.length).toBe(500);
    expect(new Set(TR_WORDS_500).size).toBe(500);
  });

  it("tüm kelimelerdeki her harf hem TR-F hem TR-Q düzende eşlenir", () => {
    for (const layout of ["tr-f", "tr-q"] as const) {
      for (const word of TR_WORDS_500) {
        for (const ch of word) {
          expect(
            findKeyForChar(layout, ch),
            `${layout} eksik harf: ${ch} (${word})`
          ).toBeDefined();
        }
      }
    }
  });

  it("generateTurkishWordText ardışık tekrar üretmez, noktalama ve rakam ekler", () => {
    const plain = generateTurkishWordText({
      pool: "tr-200",
      wordCount: 40,
      punctuation: false,
      numbers: false,
      seed: 42,
    });
    const tokens = plain.split(" ");
    expect(tokens.length).toBe(40);
    for (let i = 1; i < tokens.length; i += 1) {
      expect(tokens[i]).not.toBe(tokens[i - 1]);
    }

    const rich = generateTurkishWordText({
      pool: "tr-500",
      wordCount: 60,
      punctuation: true,
      numbers: true,
      seed: 7,
    });
    expect(rich.endsWith(".")).toBe(true);
    expect(/[.,;?!]/.test(rich)).toBe(true);
    expect(/\d/.test(rich)).toBe(true);
  });

  it("buildWeakKeyDrill kullanıcının hatalı tuşlarını içeren kelimelere odaklanır", () => {
    const stats: KeyErrorStat[] = [
      { id: "tr-f:KeyE", layout: "tr-f", keyId: "KeyE", label: "Ğ", hits: 20, errors: 7 },
      { id: "tr-f:Quote", layout: "tr-f", keyId: "Quote", label: "Ş", hits: 25, errors: 5 },
    ];
    const drill = buildWeakKeyDrill(stats, "tr-f", 24, 11);
    expect(drill.usedFallback).toBe(false);
    expect(drill.focusLabels).toEqual(["Ğ", "Ş"]);
    const words = drill.text.split(" ");
    expect(words.length).toBe(24);
    const matching = words.filter((w) => w.includes("ğ") || w.includes("ş"));
    expect(matching.length).toBeGreaterThanOrEqual(20);

    const fallback = buildWeakKeyDrill([], "tr-q", 20, 11);
    expect(fallback.usedFallback).toBe(true);
    expect(fallback.text.split(" ").length).toBe(20);
  });

  it("tutarlılık yüzdesi ve tempo imleci konumu doğru hesaplanır", () => {
    expect(
      computeConsistency([
        { sec: 1, wpm: 60, rawWpm: 60, errors: 0 },
        { sec: 2, wpm: 60, rawWpm: 60, errors: 0 },
        { sec: 3, wpm: 60, rawWpm: 60, errors: 0 },
      ])
    ).toBe(100);

    const uneven = computeConsistency([
      { sec: 1, wpm: 30, rawWpm: 30, errors: 1 },
      { sec: 2, wpm: 90, rawWpm: 90, errors: 0 },
    ]);
    expect(uneven).toBeLessThan(80);
    expect(uneven).toBeGreaterThanOrEqual(0);

    // 60 WPM = 300 chars/min = 5 chars/sec -> at 4s, char index = 20
    expect(getPacerCharIndex(60, 4, 200)).toBe(20);
    expect(getPacerCharIndex(60, 100, 50)).toBe(49);
  });
});
