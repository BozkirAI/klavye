import type { CharKeyTarget, FingerId, KeyboardLayout, KeySpec, LayoutId } from "../types/klavye";

export const FINGER_META: Record<
  FingerId,
  { name: string; shortName: string; hand: "left" | "right" | "thumb" }
> = {
  "left-pinky": { name: "Sol serçe", shortName: "Sol 5", hand: "left" },
  "left-ring": { name: "Sol yüzük", shortName: "Sol 4", hand: "left" },
  "left-middle": { name: "Sol orta", shortName: "Sol 3", hand: "left" },
  "left-index": { name: "Sol işaret", shortName: "Sol 2", hand: "left" },
  "right-index": { name: "Sağ işaret", shortName: "Sağ 2", hand: "right" },
  "right-middle": { name: "Sağ orta", shortName: "Sağ 3", hand: "right" },
  "right-ring": { name: "Sağ yüzük", shortName: "Sağ 4", hand: "right" },
  "right-pinky": { name: "Sağ serçe", shortName: "Sağ 5", hand: "right" },
  thumb: { name: "Başparmak", shortName: "Boşluk", hand: "thumb" },
};

/**
 * Official TS 2117 Turkish F Keyboard Layout (ISO-TR 105)
 * Home row: U I E A Ü | T K M L Y Ş (homing bumps on A & K)
 */
export const TR_F_LAYOUT: KeyboardLayout = {
  id: "tr-f",
  name: "Türkçe F Klavye",
  shortName: "TR-F",
  standard: "TS 2117",
  homeRowHint: "Sol el: U İ E A · Sağ el: K M L Y (çıkıntılar A ve K)",
  rows: [
    [
      { id: "Backquote", row: 0, width: 1, label: "+", char: "+", shift: "*", altGr: "<", finger: "left-pinky" },
      { id: "Digit1", row: 0, width: 1, label: "1", char: "1", shift: "!", altGr: ">", finger: "left-pinky" },
      { id: "Digit2", row: 0, width: 1, label: "2", char: "2", shift: "\"", altGr: "£", finger: "left-ring" },
      { id: "Digit3", row: 0, width: 1, label: "3", char: "3", shift: "^", altGr: "#", finger: "left-middle" },
      { id: "Digit4", row: 0, width: 1, label: "4", char: "4", shift: "$", altGr: "$", finger: "left-index" },
      { id: "Digit5", row: 0, width: 1, label: "5", char: "5", shift: "%", altGr: "½", finger: "left-index" },
      { id: "Digit6", row: 0, width: 1, label: "6", char: "6", shift: "&", finger: "right-index" },
      { id: "Digit7", row: 0, width: 1, label: "7", char: "7", shift: "'", altGr: "{", finger: "right-index" },
      { id: "Digit8", row: 0, width: 1, label: "8", char: "8", shift: "(", altGr: "[", finger: "right-middle" },
      { id: "Digit9", row: 0, width: 1, label: "9", char: "9", shift: ")", altGr: "]", finger: "right-ring" },
      { id: "Digit0", row: 0, width: 1, label: "0", char: "0", shift: "=", altGr: "}", finger: "right-pinky" },
      { id: "Minus", row: 0, width: 1, label: "/", char: "/", shift: "?", altGr: "\\", finger: "right-pinky" },
      { id: "Equal", row: 0, width: 1, label: "-", char: "-", shift: "_", altGr: "|", finger: "right-pinky" },
      { id: "Backspace", row: 0, width: 2, label: "Sil", finger: "right-pinky", modifier: "backspace" },
    ],
    [
      { id: "Tab", row: 1, width: 1.5, label: "Tab", finger: "left-pinky", modifier: "tab" },
      { id: "KeyQ", row: 1, width: 1, label: "F", char: "f", shift: "F", altGr: "@", finger: "left-pinky" },
      { id: "KeyW", row: 1, width: 1, label: "G", char: "g", shift: "G", finger: "left-ring" },
      { id: "KeyE", row: 1, width: 1, label: "Ğ", char: "ğ", shift: "Ğ", finger: "left-middle" },
      { id: "KeyR", row: 1, width: 1, label: "I", char: "ı", shift: "I", finger: "left-index" },
      { id: "KeyT", row: 1, width: 1, label: "O", char: "o", shift: "O", finger: "left-index" },
      { id: "KeyY", row: 1, width: 1, label: "D", char: "d", shift: "D", finger: "right-index" },
      { id: "KeyU", row: 1, width: 1, label: "R", char: "r", shift: "R", finger: "right-index" },
      { id: "KeyI", row: 1, width: 1, label: "N", char: "n", shift: "N", finger: "right-middle" },
      { id: "KeyO", row: 1, width: 1, label: "H", char: "h", shift: "H", finger: "right-ring" },
      { id: "KeyP", row: 1, width: 1, label: "P", char: "p", shift: "P", finger: "right-pinky" },
      { id: "BracketLeft", row: 1, width: 1, label: "Q", char: "q", shift: "Q", finger: "right-pinky" },
      { id: "BracketRight", row: 1, width: 1, label: "W", char: "w", shift: "W", finger: "right-pinky" },
      { id: "Backslash", row: 1, width: 1.5, label: "X", char: "x", shift: "X", altGr: "`", finger: "right-pinky" },
    ],
    [
      { id: "CapsLock", row: 2, width: 1.75, label: "Caps", finger: "left-pinky", modifier: "caps" },
      { id: "KeyA", row: 2, width: 1, label: "U", char: "u", shift: "U", finger: "left-pinky" },
      { id: "KeyS", row: 2, width: 1, label: "İ", char: "i", shift: "İ", finger: "left-ring" },
      { id: "KeyD", row: 2, width: 1, label: "E", char: "e", shift: "E", altGr: "€", finger: "left-middle" },
      { id: "KeyF", row: 2, width: 1, label: "A", char: "a", shift: "A", finger: "left-index", homing: true },
      { id: "KeyG", row: 2, width: 1, label: "Ü", char: "ü", shift: "Ü", altGr: "~", finger: "left-index" },
      { id: "KeyH", row: 2, width: 1, label: "T", char: "t", shift: "T", finger: "right-index" },
      { id: "KeyJ", row: 2, width: 1, label: "K", char: "k", shift: "K", finger: "right-index", homing: true },
      { id: "KeyK", row: 2, width: 1, label: "M", char: "m", shift: "M", finger: "right-middle" },
      { id: "KeyL", row: 2, width: 1, label: "L", char: "l", shift: "L", finger: "right-ring" },
      { id: "Semicolon", row: 2, width: 1, label: "Y", char: "y", shift: "Y", finger: "right-pinky" },
      { id: "Quote", row: 2, width: 1, label: "Ş", char: "ş", shift: "Ş", finger: "right-pinky" },
      { id: "Enter", row: 2, width: 2.25, label: "Enter ↵", char: "\n", finger: "right-pinky", modifier: "enter" },
    ],
    [
      { id: "ShiftLeft", row: 3, width: 1.25, label: "Shift", finger: "left-pinky", modifier: "shift-left" },
      { id: "IntlBackslash", row: 3, width: 1, label: "<", char: "<", shift: ">", altGr: "|", finger: "left-pinky" },
      { id: "KeyZ", row: 3, width: 1, label: "J", char: "j", shift: "J", finger: "left-pinky" },
      { id: "KeyX", row: 3, width: 1, label: "Ö", char: "ö", shift: "Ö", finger: "left-ring" },
      { id: "KeyC", row: 3, width: 1, label: "V", char: "v", shift: "V", finger: "left-middle" },
      { id: "KeyV", row: 3, width: 1, label: "C", char: "c", shift: "C", finger: "left-index" },
      { id: "KeyB", row: 3, width: 1, label: "Ç", char: "ç", shift: "Ç", finger: "left-index" },
      { id: "KeyN", row: 3, width: 1, label: "Z", char: "z", shift: "Z", finger: "right-index" },
      { id: "KeyM", row: 3, width: 1, label: "S", char: "s", shift: "S", finger: "right-index" },
      { id: "Comma", row: 3, width: 1, label: "B", char: "b", shift: "B", finger: "right-middle" },
      { id: "Period", row: 3, width: 1, label: ".", char: ".", shift: ":", finger: "right-ring" },
      { id: "Slash", row: 3, width: 1, label: ",", char: ",", shift: ";", finger: "right-pinky" },
      { id: "ShiftRight", row: 3, width: 2.75, label: "Shift", finger: "right-pinky", modifier: "shift-right" },
    ],
    [
      { id: "ControlLeft", row: 4, width: 1.5, label: "Ctrl", finger: "left-pinky", modifier: "ctrl" },
      { id: "AltLeft", row: 4, width: 1.5, label: "Alt", finger: "thumb", modifier: "alt" },
      { id: "Space", row: 4, width: 8.5, label: "Boşluk", char: " ", finger: "thumb", modifier: "space" },
      { id: "AltRight", row: 4, width: 1.75, label: "AltGr", finger: "thumb", modifier: "altgr" },
      { id: "ControlRight", row: 4, width: 1.75, label: "Ctrl", finger: "right-pinky", modifier: "ctrl" },
    ],
  ],
};

/**
 * Standard Turkish Q Keyboard Layout (ISO-TR 105)
 * Home row: A S D F G | H J K L Ş İ (homing bumps on F & J)
 */
export const TR_Q_LAYOUT: KeyboardLayout = {
  id: "tr-q",
  name: "Türkçe Q Klavye",
  shortName: "TR-Q",
  standard: "ISO-TR Q",
  homeRowHint: "Sol el: A S D F · Sağ el: J K L Ş (çıkıntılar F ve J)",
  rows: [
    [
      { id: "Backquote", row: 0, width: 1, label: "\"", char: "\"", shift: "é", altGr: "<", finger: "left-pinky" },
      { id: "Digit1", row: 0, width: 1, label: "1", char: "1", shift: "!", altGr: ">", finger: "left-pinky" },
      { id: "Digit2", row: 0, width: 1, label: "2", char: "2", shift: "'", altGr: "£", finger: "left-ring" },
      { id: "Digit3", row: 0, width: 1, label: "3", char: "3", shift: "^", altGr: "#", finger: "left-middle" },
      { id: "Digit4", row: 0, width: 1, label: "4", char: "4", shift: "+", altGr: "$", finger: "left-index" },
      { id: "Digit5", row: 0, width: 1, label: "5", char: "5", shift: "%", altGr: "½", finger: "left-index" },
      { id: "Digit6", row: 0, width: 1, label: "6", char: "6", shift: "&", finger: "right-index" },
      { id: "Digit7", row: 0, width: 1, label: "7", char: "7", shift: "/", altGr: "{", finger: "right-index" },
      { id: "Digit8", row: 0, width: 1, label: "8", char: "8", shift: "(", altGr: "[", finger: "right-middle" },
      { id: "Digit9", row: 0, width: 1, label: "9", char: "9", shift: ")", altGr: "]", finger: "right-ring" },
      { id: "Digit0", row: 0, width: 1, label: "0", char: "0", shift: "=", altGr: "}", finger: "right-pinky" },
      { id: "Minus", row: 0, width: 1, label: "*", char: "*", shift: "?", altGr: "\\", finger: "right-pinky" },
      { id: "Equal", row: 0, width: 1, label: "-", char: "-", shift: "_", altGr: "|", finger: "right-pinky" },
      { id: "Backspace", row: 0, width: 2, label: "Sil", finger: "right-pinky", modifier: "backspace" },
    ],
    [
      { id: "Tab", row: 1, width: 1.5, label: "Tab", finger: "left-pinky", modifier: "tab" },
      { id: "KeyQ", row: 1, width: 1, label: "Q", char: "q", shift: "Q", altGr: "@", finger: "left-pinky" },
      { id: "KeyW", row: 1, width: 1, label: "W", char: "w", shift: "W", finger: "left-ring" },
      { id: "KeyE", row: 1, width: 1, label: "E", char: "e", shift: "E", altGr: "€", finger: "left-middle" },
      { id: "KeyR", row: 1, width: 1, label: "R", char: "r", shift: "R", finger: "left-index" },
      { id: "KeyT", row: 1, width: 1, label: "T", char: "t", shift: "T", finger: "left-index" },
      { id: "KeyY", row: 1, width: 1, label: "Y", char: "y", shift: "Y", finger: "right-index" },
      { id: "KeyU", row: 1, width: 1, label: "U", char: "u", shift: "U", finger: "right-index" },
      { id: "KeyI", row: 1, width: 1, label: "I", char: "ı", shift: "I", finger: "right-middle" },
      { id: "KeyO", row: 1, width: 1, label: "O", char: "o", shift: "O", finger: "right-ring" },
      { id: "KeyP", row: 1, width: 1, label: "P", char: "p", shift: "P", finger: "right-pinky" },
      { id: "BracketLeft", row: 1, width: 1, label: "Ğ", char: "ğ", shift: "Ğ", finger: "right-pinky" },
      { id: "BracketRight", row: 1, width: 1, label: "Ü", char: "ü", shift: "Ü", altGr: "~", finger: "right-pinky" },
      { id: "Backslash", row: 1, width: 1.5, label: ",", char: ",", shift: ";", altGr: "`", finger: "right-pinky" },
    ],
    [
      { id: "CapsLock", row: 2, width: 1.75, label: "Caps", finger: "left-pinky", modifier: "caps" },
      { id: "KeyA", row: 2, width: 1, label: "A", char: "a", shift: "A", finger: "left-pinky" },
      { id: "KeyS", row: 2, width: 1, label: "S", char: "s", shift: "S", finger: "left-ring" },
      { id: "KeyD", row: 2, width: 1, label: "D", char: "d", shift: "D", finger: "left-middle" },
      { id: "KeyF", row: 2, width: 1, label: "F", char: "f", shift: "F", finger: "left-index", homing: true },
      { id: "KeyG", row: 2, width: 1, label: "G", char: "g", shift: "G", finger: "left-index" },
      { id: "KeyH", row: 2, width: 1, label: "H", char: "h", shift: "H", finger: "right-index" },
      { id: "KeyJ", row: 2, width: 1, label: "J", char: "j", shift: "J", finger: "right-index", homing: true },
      { id: "KeyK", row: 2, width: 1, label: "K", char: "k", shift: "K", finger: "right-middle" },
      { id: "KeyL", row: 2, width: 1, label: "L", char: "l", shift: "L", finger: "right-ring" },
      { id: "Semicolon", row: 2, width: 1, label: "Ş", char: "ş", shift: "Ş", finger: "right-pinky" },
      { id: "Quote", row: 2, width: 1, label: "İ", char: "i", shift: "İ", finger: "right-pinky" },
      { id: "Enter", row: 2, width: 2.25, label: "Enter ↵", char: "\n", finger: "right-pinky", modifier: "enter" },
    ],
    [
      { id: "ShiftLeft", row: 3, width: 1.25, label: "Shift", finger: "left-pinky", modifier: "shift-left" },
      { id: "IntlBackslash", row: 3, width: 1, label: "<", char: "<", shift: ">", altGr: "|", finger: "left-pinky" },
      { id: "KeyZ", row: 3, width: 1, label: "Z", char: "z", shift: "Z", finger: "left-pinky" },
      { id: "KeyX", row: 3, width: 1, label: "X", char: "x", shift: "X", finger: "left-ring" },
      { id: "KeyC", row: 3, width: 1, label: "C", char: "c", shift: "C", finger: "left-middle" },
      { id: "KeyV", row: 3, width: 1, label: "V", char: "v", shift: "V", finger: "left-index" },
      { id: "KeyB", row: 3, width: 1, label: "B", char: "b", shift: "B", finger: "left-index" },
      { id: "KeyN", row: 3, width: 1, label: "N", char: "n", shift: "N", finger: "right-index" },
      { id: "KeyM", row: 3, width: 1, label: "M", char: "m", shift: "M", finger: "right-index" },
      { id: "Comma", row: 3, width: 1, label: "Ö", char: "ö", shift: "Ö", finger: "right-middle" },
      { id: "Period", row: 3, width: 1, label: "Ç", char: "ç", shift: "Ç", finger: "right-ring" },
      { id: "Slash", row: 3, width: 1, label: ".", char: ".", shift: ":", finger: "right-pinky" },
      { id: "ShiftRight", row: 3, width: 2.75, label: "Shift", finger: "right-pinky", modifier: "shift-right" },
    ],
    [
      { id: "ControlLeft", row: 4, width: 1.5, label: "Ctrl", finger: "left-pinky", modifier: "ctrl" },
      { id: "AltLeft", row: 4, width: 1.5, label: "Alt", finger: "thumb", modifier: "alt" },
      { id: "Space", row: 4, width: 8.5, label: "Boşluk", char: " ", finger: "thumb", modifier: "space" },
      { id: "AltRight", row: 4, width: 1.75, label: "AltGr", finger: "thumb", modifier: "altgr" },
      { id: "ControlRight", row: 4, width: 1.75, label: "Ctrl", finger: "right-pinky", modifier: "ctrl" },
    ],
  ],
};

export const LAYOUTS: Record<LayoutId, KeyboardLayout> = {
  "tr-f": TR_F_LAYOUT,
  "tr-q": TR_Q_LAYOUT,
};

interface LayoutLookup {
  byId: Map<string, KeySpec>;
  byChar: Map<string, CharKeyTarget>;
}

const lookupCache = new Map<LayoutId, LayoutLookup>();

function buildLookup(layout: KeyboardLayout): LayoutLookup {
  const byId = new Map<string, KeySpec>();
  const byChar = new Map<string, CharKeyTarget>();

  // Pass 1: primary and shifted keys take priority over AltGr duplicates (e.g. < and >)
  for (const row of layout.rows) {
    for (const key of row) {
      byId.set(key.id, key);
      const isLeftHand = FINGER_META[key.finger].hand === "left";
      const shiftKeyId: "ShiftLeft" | "ShiftRight" = isLeftHand ? "ShiftRight" : "ShiftLeft";

      if (key.char && !byChar.has(key.char)) {
        byChar.set(key.char, {
          keyId: key.id,
          finger: key.finger,
          needsShift: false,
          needsAltGr: false,
        });
      }
      if (key.shift && !byChar.has(key.shift)) {
        byChar.set(key.shift, {
          keyId: key.id,
          finger: key.finger,
          needsShift: true,
          needsAltGr: false,
          shiftKeyId,
        });
      }
    }
  }

  // Pass 2: AltGr characters ([, ], {, }, \, |, @, $, #, etc.)
  for (const row of layout.rows) {
    for (const key of row) {
      if (key.altGr && !byChar.has(key.altGr)) {
        byChar.set(key.altGr, {
          keyId: key.id,
          finger: key.finger,
          needsShift: false,
          needsAltGr: true,
        });
      }
    }
  }

  return { byId, byChar };
}

function getLookup(layoutId: LayoutId): LayoutLookup {
  const cached = lookupCache.get(layoutId);
  if (cached) return cached;
  const created = buildLookup(LAYOUTS[layoutId]);
  lookupCache.set(layoutId, created);
  return created;
}

export function getKeySpec(layoutId: LayoutId, keyId: string): KeySpec | undefined {
  return getLookup(layoutId).byId.get(keyId);
}

export function findKeyForChar(layoutId: LayoutId, char: string): CharKeyTarget | undefined {
  return getLookup(layoutId).byChar.get(char);
}

/**
 * Translates a physical KeyboardEvent.code into the selected Turkish layout character
 * when Virtual F/Q Remapping is enabled (useful for practicing F-klavye on a physical Q OS setting).
 */
export function resolveVirtualChar(
  layoutId: LayoutId,
  code: string,
  shiftKey: boolean,
  altGrKey: boolean
): string | null {
  const spec = getKeySpec(layoutId, code);
  if (!spec) return null;
  if (spec.modifier === "space") return " ";
  if (spec.modifier === "enter") return "\n";
  if (spec.modifier) return null;
  if (altGrKey && spec.altGr) return spec.altGr;
  if (shiftKey && spec.shift) return spec.shift;
  return spec.char ?? null;
}
