import { describe, expect, it } from "vitest";
import { CODE_SNIPPETS } from "../src/data/content";
import {
  LAYOUTS,
  findKeyForChar,
  getKeySpec,
  resolveVirtualChar,
} from "../src/data/layouts";

describe("Türkçe F ve Q klavye düzenleri", () => {
  it("TS 2117 Türkçe F temel sıra ve çıkıntı tuşlarını doğru tanımlar", () => {
    const fHome = LAYOUTS["tr-f"].rows[2]!;
    const chars = fHome.filter((k) => !k.modifier).map((k) => k.char);
    expect(chars).toEqual(["u", "i", "e", "a", "ü", "t", "k", "m", "l", "y", "ş"]);

    expect(getKeySpec("tr-f", "KeyF")?.char).toBe("a");
    expect(getKeySpec("tr-f", "KeyF")?.homing).toBe(true);
    expect(getKeySpec("tr-f", "KeyJ")?.char).toBe("k");
    expect(getKeySpec("tr-f", "KeyJ")?.homing).toBe(true);
  });

  it("Türkçe Q temel sıra ve çıkıntı tuşlarını doğru tanımlar", () => {
    const qHome = LAYOUTS["tr-q"].rows[2]!;
    const chars = qHome.filter((k) => !k.modifier).map((k) => k.char);
    expect(chars).toEqual(["a", "s", "d", "f", "g", "h", "j", "k", "l", "ş", "i"]);

    expect(getKeySpec("tr-q", "KeyF")?.char).toBe("f");
    expect(getKeySpec("tr-q", "KeyF")?.homing).toBe(true);
    expect(getKeySpec("tr-q", "KeyJ")?.char).toBe("j");
    expect(getKeySpec("tr-q", "KeyJ")?.homing).toBe(true);
  });

  it("Türkçe özel harfleri (ğ, ü, ş, ı, İ, ö, ç) her iki düzende eşler", () => {
    const turkishChars = ["ğ", "Ğ", "ü", "Ü", "ş", "Ş", "ı", "I", "i", "İ", "ö", "Ö", "ç", "Ç"];
    for (const layout of ["tr-f", "tr-q"] as const) {
      for (const ch of turkishChars) {
        const target = findKeyForChar(layout, ch);
        expect(target, `${layout} eksik karakter: ${ch}`).toBeDefined();
      }
    }
  });

  it("büyük harf için karşı el Shift tuşunu önerir", () => {
    // TR-F: 'A' is left-index -> should highlight ShiftRight
    const upperA = findKeyForChar("tr-f", "A");
    expect(upperA?.needsShift).toBe(true);
    expect(upperA?.shiftKeyId).toBe("ShiftRight");

    // TR-F: 'K' is right-index -> should highlight ShiftLeft
    const upperK = findKeyForChar("tr-f", "K");
    expect(upperK?.needsShift).toBe(true);
    expect(upperK?.shiftKeyId).toBe("ShiftLeft");
  });

  it("sanal F/Q tuş eşleme fiziksel KeyQ tuşunu F düzende f, Q düzende q olarak çevirir", () => {
    expect(resolveVirtualChar("tr-f", "KeyQ", false, false)).toBe("f");
    expect(resolveVirtualChar("tr-f", "KeyQ", true, false)).toBe("F");
    expect(resolveVirtualChar("tr-f", "KeyQ", false, true)).toBe("@");
    expect(resolveVirtualChar("tr-q", "KeyQ", false, false)).toBe("q");
    expect(resolveVirtualChar("tr-q", "KeyS", false, false)).toBe("s");
    expect(resolveVirtualChar("tr-f", "KeyS", false, false)).toBe("i");
    expect(resolveVirtualChar("tr-f", "KeyS", true, false)).toBe("İ");
  });

  it("Python, JS ve SQL kod parçalarındaki tüm karakterler hem F hem Q düzende eşlenir", () => {
    for (const layout of ["tr-f", "tr-q"] as const) {
      expect(findKeyForChar(layout, "<")?.keyId).toBe("IntlBackslash");
      expect(findKeyForChar(layout, ">")?.keyId).toBe("IntlBackslash");
      expect(findKeyForChar(layout, "[")?.needsAltGr).toBe(true);
      expect(findKeyForChar(layout, "]")?.needsAltGr).toBe(true);

      for (const snippet of CODE_SNIPPETS) {
        for (const ch of snippet.text) {
          const target = findKeyForChar(layout, ch);
          expect(target, `${layout} (${snippet.id}) eksik karakter: ${JSON.stringify(ch)}`).toBeDefined();
        }
      }
    }
  });
});
