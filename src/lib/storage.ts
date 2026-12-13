import { CODE_SNIPPETS, DEFAULT_CUSTOM_TEXT, LESSONS, ZABIT_EXAMS } from "../data/content";
import { getKeySpec } from "../data/layouts";
import { getInitialThemePreset, isValidThemePreset } from "./theme";
import type {
  BackupPayload,
  DailyPoint,
  KeyErrorStat,
  LayoutId,
  SessionRecord,
  ThemePresetId,
  UserPrefs,
} from "../types/klavye";

export const PREFS_STORAGE_KEY = "bozkiredu-klavye-prefs-v1";
const FALLBACK_SESSIONS_KEY = "bozkiredu-klavye-sessions-fallback-v1";
const FALLBACK_KEYSTATS_KEY = "bozkiredu-klavye-keystats-fallback-v1";

const DB_NAME = "bozkiredu-klavye-db";
const DB_VERSION = 1;
const STORE_SESSIONS = "sessions";
const STORE_KEYSTATS = "keyStats";

export function formatDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatShortTurkishDate(dayKey: string): string {
  const parts = dayKey.split("-");
  const monthIdx = Number(parts[1] ?? "1") - 1;
  const dayNum = Number(parts[2] ?? "1");
  const months = [
    "Oca",
    "Şub",
    "Mar",
    "Nis",
    "May",
    "Haz",
    "Tem",
    "Ağu",
    "Eyl",
    "Eki",
    "Kas",
    "Ara",
  ];
  return `${dayNum} ${months[monthIdx] ?? "Oca"}`;
}

export function getDefaultPrefs(): UserPrefs {
  const firstF = LESSONS.find((l) => l.layout === "tr-f")?.id ?? "f-01-temel";
  const firstQ = LESSONS.find((l) => l.layout === "tr-q")?.id ?? "q-01-temel";
  return {
    layout: "tr-f",
    mode: "words",
    wordPool: "tr-200",
    wordTestKind: "time",
    wordDurationSec: 30,
    wordCountTarget: 50,
    wordPunctuation: false,
    wordNumbers: false,
    pacerMode: "off",
    lessonIdByLayout: {
      "tr-f": firstF,
      "tr-q": firstQ,
    },
    examDurationSec: 180,
    examTextId: ZABIT_EXAMS[0]!.id,
    codeLanguage: "python",
    codeSnippetId: CODE_SNIPPETS[0]!.id,
    customText: DEFAULT_CUSTOM_TEXT,
    soundEnabled: false,
    soundProfile: "mechanical",
    showFingerZones: true,
    showHeatmap: false,
    virtualRemap: false,
    animationsEnabled: true,
    visualEffectsEnabled: true,
    completedLessons: [],
  };
}

export function loadPrefs(): UserPrefs {
  const defaults = getDefaultPrefs();
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<UserPrefs>;
    return {
      ...defaults,
      ...parsed,
      layout: parsed.layout === "tr-q" ? "tr-q" : "tr-f",
      mode:
        parsed.mode === "words" ||
        parsed.mode === "lessons" ||
        parsed.mode === "zabit" ||
        parsed.mode === "code" ||
        parsed.mode === "custom"
          ? parsed.mode
          : "words",
      wordPool:
        parsed.wordPool === "tr-500" || parsed.wordPool === "weak-keys"
          ? parsed.wordPool
          : "tr-200",
      wordTestKind: parsed.wordTestKind === "count" ? "count" : "time",
      wordDurationSec:
        parsed.wordDurationSec === 15 || parsed.wordDurationSec === 60
          ? parsed.wordDurationSec
          : 30,
      wordCountTarget:
        parsed.wordCountTarget === 25 || parsed.wordCountTarget === 100
          ? parsed.wordCountTarget
          : 50,
      wordPunctuation: Boolean(parsed.wordPunctuation),
      wordNumbers: Boolean(parsed.wordNumbers),
      pacerMode:
        parsed.pacerMode === "pb" ||
        parsed.pacerMode === "zabit" ||
        parsed.pacerMode === "60" ||
        parsed.pacerMode === "85"
          ? parsed.pacerMode
          : "off",
      examDurationSec: parsed.examDurationSec === 60 ? 60 : 180,
      codeLanguage:
        parsed.codeLanguage === "javascript" || parsed.codeLanguage === "sql"
          ? parsed.codeLanguage
          : "python",
      soundProfile:
        parsed.soundProfile === "soft" || parsed.soundProfile === "typewriter"
          ? parsed.soundProfile
          : "mechanical",
      lessonIdByLayout: {
        ...defaults.lessonIdByLayout,
        ...(parsed.lessonIdByLayout ?? {}),
      },
      completedLessons: Array.isArray(parsed.completedLessons)
        ? parsed.completedLessons.filter((id): id is string => typeof id === "string")
        : [],
    };
  } catch {
    return defaults;
  }
}

export function savePrefs(prefs: UserPrefs): void {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore quota errors
  }
}

export function getLocalStorageUsageKB(): number {
  try {
    let bytes = 0;
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (!k) continue;
      const v = localStorage.getItem(k) ?? "";
      bytes += (k.length + v.length) * 2;
    }
    return Math.max(0.1, Number((bytes / 1024).toFixed(1)));
  } catch {
    return 0;
  }
}

function hasIndexedDb(): boolean {
  return typeof indexedDB !== "undefined";
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SESSIONS)) {
        const store = db.createObjectStore(STORE_SESSIONS, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt", { unique: false });
        store.createIndex("dayKey", "dayKey", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_KEYSTATS)) {
        db.createObjectStore(STORE_KEYSTATS, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB açılamadı"));
  });
}

function loadFallbackArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function saveFallbackArray<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export async function listSessions(): Promise<SessionRecord[]> {
  if (!hasIndexedDb()) {
    return loadFallbackArray<SessionRecord>(FALLBACK_SESSIONS_KEY).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SESSIONS, "readonly");
      const req = tx.objectStore(STORE_SESSIONS).getAll();
      req.onsuccess = () => {
        const rows = (req.result as SessionRecord[]).sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        );
        db.close();
        resolve(rows);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return loadFallbackArray<SessionRecord>(FALLBACK_SESSIONS_KEY);
  }
}

export async function listKeyStats(): Promise<KeyErrorStat[]> {
  if (!hasIndexedDb()) {
    return loadFallbackArray<KeyErrorStat>(FALLBACK_KEYSTATS_KEY);
  }
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_KEYSTATS, "readonly");
      const req = tx.objectStore(STORE_KEYSTATS).getAll();
      req.onsuccess = () => {
        db.close();
        resolve(req.result as KeyErrorStat[]);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return loadFallbackArray<KeyErrorStat>(FALLBACK_KEYSTATS_KEY);
  }
}

export async function recordCompletedSession(
  session: SessionRecord,
  keyHits: Record<string, number>,
  keyErrors: Record<string, number>
): Promise<{ sessions: SessionRecord[]; keyStats: KeyErrorStat[] }> {
  const existingStats = await listKeyStats();
  const statMap = new Map<string, KeyErrorStat>(existingStats.map((s) => [s.id, { ...s }]));

  const touchedKeys = new Set([...Object.keys(keyHits), ...Object.keys(keyErrors)]);
  const updatedStats: KeyErrorStat[] = [];

  for (const keyId of touchedKeys) {
    const compositeId = `${session.layout}:${keyId}`;
    const spec = getKeySpec(session.layout, keyId);
    const label = spec?.label ?? keyId;
    const prev = statMap.get(compositeId) ?? {
      id: compositeId,
      layout: session.layout,
      keyId,
      label,
      hits: 0,
      errors: 0,
    };
    prev.hits += keyHits[keyId] ?? 0;
    prev.errors += keyErrors[keyId] ?? 0;
    statMap.set(compositeId, prev);
    updatedStats.push(prev);
  }

  const allStats = [...statMap.values()];

  if (!hasIndexedDb()) {
    const prevSessions = loadFallbackArray<SessionRecord>(FALLBACK_SESSIONS_KEY);
    const nextSessions = [session, ...prevSessions].slice(0, 500);
    saveFallbackArray(FALLBACK_SESSIONS_KEY, nextSessions);
    saveFallbackArray(FALLBACK_KEYSTATS_KEY, allStats);
    return { sessions: nextSessions, keyStats: allStats };
  }

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_SESSIONS, STORE_KEYSTATS], "readwrite");
      tx.objectStore(STORE_SESSIONS).put(session);
      const keyStore = tx.objectStore(STORE_KEYSTATS);
      for (const item of updatedStats) {
        keyStore.put(item);
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    const prevSessions = loadFallbackArray<SessionRecord>(FALLBACK_SESSIONS_KEY);
    saveFallbackArray(FALLBACK_SESSIONS_KEY, [session, ...prevSessions].slice(0, 500));
    saveFallbackArray(FALLBACK_KEYSTATS_KEY, allStats);
  }

  const sessions = await listSessions();
  return { sessions, keyStats: allStats };
}

export async function clearKeyStatsForLayout(layout?: LayoutId): Promise<KeyErrorStat[]> {
  const current = await listKeyStats();
  const kept = layout ? current.filter((s) => s.layout !== layout) : [];

  if (!hasIndexedDb()) {
    saveFallbackArray(FALLBACK_KEYSTATS_KEY, kept);
    return kept;
  }

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KEYSTATS, "readwrite");
      const store = tx.objectStore(STORE_KEYSTATS);
      store.clear();
      for (const item of kept) {
        store.put(item);
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    saveFallbackArray(FALLBACK_KEYSTATS_KEY, kept);
  }

  return kept;
}

export async function clearAllHistory(): Promise<void> {
  try {
    localStorage.removeItem(FALLBACK_SESSIONS_KEY);
    localStorage.removeItem(FALLBACK_KEYSTATS_KEY);
  } catch {
    // ignore
  }
  if (!hasIndexedDb()) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_SESSIONS, STORE_KEYSTATS], "readwrite");
      tx.objectStore(STORE_SESSIONS).clear();
      tx.objectStore(STORE_KEYSTATS).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // ignore
  }
}

export async function buildBackupPayload(
  prefs: UserPrefs,
  themePreset: ThemePresetId
): Promise<BackupPayload> {
  const [sessions, keyStats] = await Promise.all([listSessions(), listKeyStats()]);
  return {
    schema: "bozkiredu-klavye-backup-v1",
    exportedAt: new Date().toISOString(),
    themePreset,
    prefs,
    sessions,
    keyStats,
  };
}

export function validateBackupPayload(raw: unknown): BackupPayload {
  if (!raw || typeof raw !== "object") {
    throw new Error("Geçersiz JSON dosyası.");
  }
  const obj = raw as Record<string, unknown>;
  if (obj.schema !== "bozkiredu-klavye-backup-v1") {
    throw new Error("Bu dosya BozkırEdu Klavye yedek biçimiyle uyumlu değil.");
  }
  if (!Array.isArray(obj.sessions) || !Array.isArray(obj.keyStats)) {
    throw new Error("Yedek dosyasında oturum veya tuş istatistiği listesi eksik.");
  }

  const defaults = getDefaultPrefs();
  const rawPrefs = (obj.prefs && typeof obj.prefs === "object" ? obj.prefs : {}) as Partial<UserPrefs>;
  const prefs: UserPrefs = {
    ...defaults,
    ...rawPrefs,
    layout: rawPrefs.layout === "tr-q" ? "tr-q" : "tr-f",
    mode:
      rawPrefs.mode === "words" ||
      rawPrefs.mode === "lessons" ||
      rawPrefs.mode === "zabit" ||
      rawPrefs.mode === "code" ||
      rawPrefs.mode === "custom"
        ? rawPrefs.mode
        : "words",
    wordPool:
      rawPrefs.wordPool === "tr-500" || rawPrefs.wordPool === "weak-keys"
        ? rawPrefs.wordPool
        : "tr-200",
    wordTestKind: rawPrefs.wordTestKind === "count" ? "count" : "time",
    wordDurationSec:
      rawPrefs.wordDurationSec === 15 || rawPrefs.wordDurationSec === 60
        ? rawPrefs.wordDurationSec
        : 30,
    wordCountTarget:
      rawPrefs.wordCountTarget === 25 || rawPrefs.wordCountTarget === 100
        ? rawPrefs.wordCountTarget
        : 50,
    wordPunctuation: Boolean(rawPrefs.wordPunctuation),
    wordNumbers: Boolean(rawPrefs.wordNumbers),
    pacerMode:
      rawPrefs.pacerMode === "pb" ||
      rawPrefs.pacerMode === "zabit" ||
      rawPrefs.pacerMode === "60" ||
      rawPrefs.pacerMode === "85"
        ? rawPrefs.pacerMode
        : "off",
    examDurationSec: rawPrefs.examDurationSec === 60 ? 60 : 180,
    lessonIdByLayout: {
      ...defaults.lessonIdByLayout,
      ...(rawPrefs.lessonIdByLayout ?? {}),
    },
    completedLessons: Array.isArray(rawPrefs.completedLessons)
      ? rawPrefs.completedLessons.filter((v): v is string => typeof v === "string")
      : [],
  };

  const sessions: SessionRecord[] = obj.sessions
    .filter((item): item is SessionRecord => {
      if (!item || typeof item !== "object") return false;
      const r = item as Record<string, unknown>;
      return (
        typeof r.id === "string" &&
        typeof r.createdAt === "string" &&
        typeof r.dayKey === "string" &&
        typeof r.wpm === "number" &&
        typeof r.accuracy === "number"
      );
    })
    .slice(0, 2000);

  const keyStats: KeyErrorStat[] = obj.keyStats
    .filter((item): item is KeyErrorStat => {
      if (!item || typeof item !== "object") return false;
      const k = item as Record<string, unknown>;
      return (
        typeof k.id === "string" &&
        (k.layout === "tr-f" || k.layout === "tr-q") &&
        typeof k.keyId === "string" &&
        typeof k.hits === "number" &&
        typeof k.errors === "number"
      );
    })
    .slice(0, 500);

  const themePreset: ThemePresetId = isValidThemePreset(obj.themePreset)
    ? obj.themePreset
    : getInitialThemePreset();

  return {
    schema: "bozkiredu-klavye-backup-v1",
    exportedAt: typeof obj.exportedAt === "string" ? obj.exportedAt : new Date().toISOString(),
    themePreset,
    prefs,
    sessions,
    keyStats,
  };
}

export async function restoreBackupPayload(payload: BackupPayload): Promise<void> {
  savePrefs(payload.prefs);
  if (!hasIndexedDb()) {
    saveFallbackArray(FALLBACK_SESSIONS_KEY, payload.sessions);
    saveFallbackArray(FALLBACK_KEYSTATS_KEY, payload.keyStats);
    return;
  }

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_SESSIONS, STORE_KEYSTATS], "readwrite");
      const sessionStore = tx.objectStore(STORE_SESSIONS);
      const keyStore = tx.objectStore(STORE_KEYSTATS);
      sessionStore.clear();
      keyStore.clear();
      for (const s of payload.sessions) sessionStore.put(s);
      for (const k of payload.keyStats) keyStore.put(k);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    saveFallbackArray(FALLBACK_SESSIONS_KEY, payload.sessions);
    saveFallbackArray(FALLBACK_KEYSTATS_KEY, payload.keyStats);
  }
}

export function aggregateDailyProgress(
  sessions: SessionRecord[],
  layoutFilter?: LayoutId
): DailyPoint[] {
  const filtered = layoutFilter ? sessions.filter((s) => s.layout === layoutFilter) : sessions;
  const byDay = new Map<
    string,
    { wpmSum: number; bestWpm: number; accSum: number; count: number }
  >();

  for (const s of filtered) {
    const entry = byDay.get(s.dayKey) ?? { wpmSum: 0, bestWpm: 0, accSum: 0, count: 0 };
    entry.wpmSum += s.wpm;
    entry.bestWpm = Math.max(entry.bestWpm, s.wpm);
    entry.accSum += s.accuracy;
    entry.count += 1;
    byDay.set(s.dayKey, entry);
  }

  return [...byDay.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([dayKey, agg]) => ({
      dayKey,
      label: formatShortTurkishDate(dayKey),
      avgWpm: Math.round(agg.wpmSum / agg.count),
      bestWpm: agg.bestWpm,
      avgAccuracy: Math.round(agg.accSum / agg.count),
      sessions: agg.count,
    }));
}

export function getBestWpmForLayout(
  sessions: SessionRecord[],
  layout: LayoutId
): number {
  let best = 0;
  for (const s of sessions) {
    if (s.layout === layout && s.wpm > best) {
      best = s.wpm;
    }
  }
  return best;
}

export function getTopMissedKeys(
  keyStats: KeyErrorStat[],
  layout: LayoutId,
  limit = 6
): (KeyErrorStat & { errorRate: number })[] {
  return keyStats
    .filter((s) => s.layout === layout && s.errors > 0)
    .map((s) => ({
      ...s,
      errorRate: s.hits > 0 ? Math.min(100, Math.round((s.errors / s.hits) * 100)) : 100,
    }))
    .sort((a, b) => b.errors - a.errors || b.errorRate - a.errorRate)
    .slice(0, limit);
}
