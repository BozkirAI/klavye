export type LayoutId = "tr-f" | "tr-q";

export type StudyMode = "words" | "lessons" | "zabit" | "code" | "custom";

export type WordPoolId = "tr-200" | "tr-500" | "weak-keys";

export type WordTestKind = "time" | "count";

export type WordDurationSec = 15 | 30 | 60;

export type WordCountTarget = 25 | 50 | 100;

export type PacerMode = "off" | "pb" | "zabit" | "60" | "85";

export interface TimelineSample {
  sec: number;
  wpm: number;
  rawWpm: number;
  errors: number;
}

export type CodeLanguage = "python" | "javascript" | "sql";

export type ExamDurationSec = 60 | 180;

export type SoundProfile = "mechanical" | "soft" | "typewriter";

export type ThemePresetId =
  | "bw-light"
  | "bw-dark"
  | "paper"
  | "midnight"
  | "terminal"
  | "nordic"
  | "forest"
  | "latte"
  | "slate"
  | "amber";

export type ResolvedTheme = "light" | "dark";

export type FingerId =
  | "left-pinky"
  | "left-ring"
  | "left-middle"
  | "left-index"
  | "right-index"
  | "right-middle"
  | "right-ring"
  | "right-pinky"
  | "thumb";

export interface KeySpec {
  /** Physical KeyboardEvent.code or logical id */
  id: string;
  row: 0 | 1 | 2 | 3 | 4;
  /** Width in standard 1u key units */
  width: number;
  /** Main display label */
  label: string;
  /** Primary unshifted character (if printable) */
  char?: string;
  /** Shifted character (if printable) */
  shift?: string;
  /** AltGr character (if printable) */
  altGr?: string;
  /** Finger responsible for pressing this key */
  finger: FingerId;
  /** Tactile home-row homing bump (F/J on Q, A/K on F) */
  homing?: boolean;
  /** Non-printable modifier/action key */
  modifier?: "shift-left" | "shift-right" | "backspace" | "tab" | "caps" | "enter" | "space" | "ctrl" | "alt" | "altgr" | "meta";
}

export interface KeyboardLayout {
  id: LayoutId;
  name: string;
  shortName: string;
  standard: string;
  homeRowHint: string;
  rows: KeySpec[][];
}

export interface CharKeyTarget {
  keyId: string;
  finger: FingerId;
  needsShift: boolean;
  needsAltGr: boolean;
  shiftKeyId?: "ShiftLeft" | "ShiftRight";
}

export type LessonStage = "home" | "top-bottom" | "punctuation";

export interface LessonSpec {
  id: string;
  layout: LayoutId;
  stage: LessonStage;
  stageLabel: string;
  order: number;
  title: string;
  focusKeys: string[];
  targetWpm: number;
  targetAccuracy: number;
  text: string;
}

export interface ExamTextSpec {
  id: string;
  title: string;
  category: string;
  text: string;
}

export interface CodeSnippetSpec {
  id: string;
  language: CodeLanguage;
  title: string;
  summary: string;
  text: string;
}

export interface SessionRecord {
  id: string;
  createdAt: string;
  dayKey: string;
  mode: StudyMode;
  subId: string;
  title: string;
  layout: LayoutId;
  durationSec: number;
  elapsedSec: number;
  wpm: number;
  rawWpm: number;
  cpm: number;
  accuracy: number;
  errors: number;
  correctChars: number;
  totalChars: number;
  correctWords: number;
  consistency?: number;
  examPassed?: boolean;
  keyErrors: Record<string, number>;
}

export interface KeyErrorStat {
  /** Composite key: `${layout}:${keyId}` */
  id: string;
  layout: LayoutId;
  keyId: string;
  label: string;
  hits: number;
  errors: number;
}

export interface UserPrefs {
  layout: LayoutId;
  mode: StudyMode;
  wordPool: WordPoolId;
  wordTestKind: WordTestKind;
  wordDurationSec: WordDurationSec;
  wordCountTarget: WordCountTarget;
  wordPunctuation: boolean;
  wordNumbers: boolean;
  pacerMode: PacerMode;
  lessonIdByLayout: Record<LayoutId, string>;
  examDurationSec: ExamDurationSec;
  examTextId: string;
  codeLanguage: CodeLanguage;
  codeSnippetId: string;
  customText: string;
  soundEnabled: boolean;
  soundProfile: SoundProfile;
  showFingerZones: boolean;
  showHeatmap: boolean;
  virtualRemap: boolean;
  animationsEnabled: boolean;
  visualEffectsEnabled: boolean;
  completedLessons: string[];
}

export interface BackupPayload {
  schema: "bozkiredu-klavye-backup-v1";
  exportedAt: string;
  themePreset: ThemePresetId;
  prefs: UserPrefs;
  sessions: SessionRecord[];
  keyStats: KeyErrorStat[];
}

export interface DailyPoint {
  dayKey: string;
  label: string;
  avgWpm: number;
  bestWpm: number;
  avgAccuracy: number;
  sessions: number;
}
