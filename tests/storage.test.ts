import { beforeEach, describe, expect, it } from "vitest";
import {
  aggregateDailyProgress,
  buildBackupPayload,
  clearAllHistory,
  getDefaultPrefs,
  getTopMissedKeys,
  listKeyStats,
  listSessions,
  loadPrefs,
  recordCompletedSession,
  restoreBackupPayload,
  savePrefs,
  validateBackupPayload,
} from "../src/lib/storage";
import type { SessionRecord } from "../src/types/klavye";

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

const memoryStorage = createMemoryStorage();
Object.defineProperty(globalThis, "localStorage", {
  value: memoryStorage,
  configurable: true,
  writable: true,
});

describe("Depolama, günlük gelişim ve JSON yedekleme", () => {
  beforeEach(async () => {
    localStorage.clear();
    await clearAllHistory();
  });

  it("tercihleri localStorage üzerine kaydeder ve geri okur", () => {
    const prefs = getDefaultPrefs();
    prefs.layout = "tr-q";
    prefs.soundEnabled = true;
    savePrefs(prefs);

    const loaded = loadPrefs();
    expect(loaded.layout).toBe("tr-q");
    expect(loaded.soundEnabled).toBe(true);
  });

  it("oturum ve tuş hatalarını kaydedip günlük gelişim ve en hatalı tuşları hesaplar", async () => {
    const s1: SessionRecord = {
      id: "s-1",
      createdAt: "2026-12-10T10:00:00.000Z",
      dayKey: "2026-12-10",
      mode: "lessons",
      subId: "f-01-temel",
      title: "Temel Sıra",
      layout: "tr-f",
      durationSec: 40,
      elapsedSec: 40,
      wpm: 42,
      rawWpm: 45,
      cpm: 210,
      accuracy: 95,
      errors: 3,
      correctChars: 140,
      totalChars: 143,
      correctWords: 28,
      keyErrors: { KeyF: 2, KeyJ: 1 },
    };

    const s2: SessionRecord = {
      ...s1,
      id: "s-2",
      createdAt: "2026-12-11T10:00:00.000Z",
      dayKey: "2026-12-11",
      wpm: 54,
      accuracy: 98,
      errors: 1,
      keyErrors: { KeyF: 1 },
    };

    await recordCompletedSession(s1, { KeyF: 10, KeyJ: 8 }, { KeyF: 2, KeyJ: 1 });
    await recordCompletedSession(s2, { KeyF: 10 }, { KeyF: 1 });

    const sessions = await listSessions();
    const keyStats = await listKeyStats();
    expect(sessions.length).toBe(2);

    const daily = aggregateDailyProgress(sessions, "tr-f");
    expect(daily.length).toBe(2);
    expect(daily[0]?.avgWpm).toBe(42);
    expect(daily[1]?.avgWpm).toBe(54);

    const topMissed = getTopMissedKeys(keyStats, "tr-f", 3);
    expect(topMissed[0]?.keyId).toBe("KeyF");
    expect(topMissed[0]?.errors).toBe(3);
  });

  it("tek JSON yedek dosyasını doğrular ve geri yükler", async () => {
    const prefs = getDefaultPrefs();
    prefs.layout = "tr-q";
    const s1: SessionRecord = {
      id: "s-backup",
      createdAt: "2026-12-12T12:00:00.000Z",
      dayKey: "2026-12-12",
      mode: "zabit",
      subId: "zabit-durusma-180s",
      title: "Duruşma Tutanağı",
      layout: "tr-q",
      durationSec: 180,
      elapsedSec: 180,
      wpm: 62,
      rawWpm: 64,
      cpm: 310,
      accuracy: 97,
      errors: 4,
      correctChars: 930,
      totalChars: 934,
      correctWords: 120,
      examPassed: true,
      keyErrors: { KeyA: 2 },
    };

    await recordCompletedSession(s1, { KeyA: 40 }, { KeyA: 2 });
    const payload = await buildBackupPayload(prefs, "terminal");
    const roundTripped = validateBackupPayload(JSON.parse(JSON.stringify(payload)));

    await clearAllHistory();
    localStorage.clear();

    await restoreBackupPayload(roundTripped);
    expect(loadPrefs().layout).toBe("tr-q");
    const restored = await listSessions();
    expect(restored.length).toBe(1);
    expect(restored[0]?.id).toBe("s-backup");
  });

  it("uyumsuz şemalı JSON yedeğini reddeder", () => {
    expect(() => validateBackupPayload({ schema: "wrong" })).toThrow();
    expect(() => validateBackupPayload(null)).toThrow();
  });
});
