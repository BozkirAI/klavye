import { findKeyForChar } from "../data/layouts";
import type { LayoutId } from "../types/klavye";

export type CharState = "pending" | "correct" | "wrong";

export interface TypingMetrics {
  wpm: number;
  rawWpm: number;
  cpm: number;
  accuracy: number;
  errors: number;
  correctChars: number;
  totalTyped: number;
  correctWords: number;
  elapsedSec: number;
  remainingSec: number | null;
  progressPercent: number;
}

export interface KeystrokeOutcome {
  accepted: boolean;
  isCorrect: boolean;
  expectedChar: string | null;
  expectedKeyId: string | null;
  previousIndex: number;
  nextIndex: number;
  startedNow: boolean;
  finishedNow: boolean;
  wasBackspace?: boolean;
}

export function normalizePracticeText(raw: string, preserveNewlines: boolean): string {
  const unified = raw.replace(/\r\n?/g, "\n").replace(/\t/g, "  ");
  if (preserveNewlines) {
    return unified
      .split("\n")
      .map((line) => line.replace(/\s+$/g, ""))
      .join("\n")
      .trim();
  }
  return unified.replace(/\s+/g, " ").trim();
}

export function countCorrectWords(target: string, states: CharState[], cursor: number): number {
  let words = 0;
  let inWord = false;
  let wordValid = true;

  for (let i = 0; i < cursor; i += 1) {
    const ch = target[i];
    if (ch === " " || ch === "\n") {
      if (inWord && wordValid) words += 1;
      inWord = false;
      wordValid = true;
    } else {
      inWord = true;
      if (states[i] !== "correct") {
        wordValid = false;
      }
    }
  }

  // Count the final word if completed cleanly at end of text
  if (inWord && wordValid && cursor === target.length) {
    words += 1;
  }

  return words;
}

export class TypingEngine {
  readonly target: string;
  readonly layout: LayoutId;
  readonly durationLimitSec: number | null;

  states: CharState[];
  cursor = 0;
  startedAtMs: number | null = null;
  finishedAtMs: number | null = null;
  totalKeystrokes = 0;
  correctKeystrokes = 0;
  errors = 0;
  keyHits: Record<string, number> = {};
  keyErrors: Record<string, number> = {};

  constructor(target: string, layout: LayoutId, durationLimitSec: number | null = null) {
    this.target = target;
    this.layout = layout;
    this.durationLimitSec = durationLimitSec;
    this.states = Array.from({ length: target.length }, () => "pending");
  }

  get isStarted(): boolean {
    return this.startedAtMs !== null;
  }

  get isFinished(): boolean {
    return this.finishedAtMs !== null;
  }

  get currentChar(): string | null {
    return this.cursor < this.target.length ? this.target[this.cursor] ?? null : null;
  }

  inputChar(char: string, nowMs: number = performance.now()): KeystrokeOutcome {
    if (this.isFinished || this.cursor >= this.target.length) {
      return {
        accepted: false,
        isCorrect: false,
        expectedChar: null,
        expectedKeyId: null,
        previousIndex: this.cursor,
        nextIndex: this.cursor,
        startedNow: false,
        finishedNow: false,
      };
    }

    let startedNow = false;
    if (this.startedAtMs === null) {
      this.startedAtMs = nowMs;
      startedNow = true;
    }

    const previousIndex = this.cursor;
    const expected = this.target[previousIndex]!;
    const keyTarget = findKeyForChar(this.layout, expected);
    const expectedKeyId = keyTarget?.keyId ?? null;

    this.totalKeystrokes += 1;
    if (expectedKeyId) {
      this.keyHits[expectedKeyId] = (this.keyHits[expectedKeyId] ?? 0) + 1;
    }

    const isCorrect = char === expected;
    if (isCorrect) {
      this.states[previousIndex] = "correct";
      this.correctKeystrokes += 1;
    } else {
      this.states[previousIndex] = "wrong";
      this.errors += 1;
      if (expectedKeyId) {
        this.keyErrors[expectedKeyId] = (this.keyErrors[expectedKeyId] ?? 0) + 1;
      }
    }

    this.cursor += 1;

    let finishedNow = false;
    if (this.cursor >= this.target.length) {
      this.finishedAtMs = nowMs;
      finishedNow = true;
    }

    return {
      accepted: true,
      isCorrect,
      expectedChar: expected,
      expectedKeyId,
      previousIndex,
      nextIndex: this.cursor,
      startedNow,
      finishedNow,
    };
  }

  backspace(): KeystrokeOutcome {
    if (this.isFinished || this.cursor <= 0) {
      return {
        accepted: false,
        isCorrect: false,
        expectedChar: this.currentChar,
        expectedKeyId: null,
        previousIndex: this.cursor,
        nextIndex: this.cursor,
        startedNow: false,
        finishedNow: false,
        wasBackspace: true,
      };
    }

    const previousIndex = this.cursor;
    this.cursor -= 1;
    this.states[this.cursor] = "pending";

    return {
      accepted: true,
      isCorrect: true,
      expectedChar: this.target[this.cursor] ?? null,
      expectedKeyId: null,
      previousIndex,
      nextIndex: this.cursor,
      startedNow: false,
      finishedNow: false,
      wasBackspace: true,
    };
  }

  finishByTimer(nowMs: number = performance.now()): boolean {
    if (this.isFinished) return false;
    if (this.startedAtMs === null) {
      this.startedAtMs = nowMs;
    }
    this.finishedAtMs = nowMs;
    return true;
  }

  getMetrics(nowMs: number = performance.now()): TypingMetrics {
    const endMs = this.finishedAtMs ?? nowMs;
    let elapsedSec =
      this.startedAtMs !== null ? Math.max(0, (endMs - this.startedAtMs) / 1000) : 0;

    if (this.durationLimitSec !== null && elapsedSec > this.durationLimitSec) {
      elapsedSec = this.durationLimitSec;
    }

    let correctChars = 0;
    for (let i = 0; i < this.cursor; i += 1) {
      if (this.states[i] === "correct") correctChars += 1;
    }

    const effectiveMinutes = elapsedSec >= 0.5 ? elapsedSec / 60 : 0;
    const wpm = effectiveMinutes > 0 ? Math.round(correctChars / 5 / effectiveMinutes) : 0;
    const rawWpm =
      effectiveMinutes > 0 ? Math.round(this.totalKeystrokes / 5 / effectiveMinutes) : 0;
    const cpm = effectiveMinutes > 0 ? Math.round(correctChars / effectiveMinutes) : 0;
    const accuracy =
      this.totalKeystrokes > 0
        ? Math.round((this.correctKeystrokes / this.totalKeystrokes) * 100)
        : 100;

    const remainingSec =
      this.durationLimitSec !== null
        ? Math.max(0, Math.ceil(this.durationLimitSec - elapsedSec))
        : null;

    const progressPercent =
      this.durationLimitSec !== null
        ? Math.min(100, Math.round((elapsedSec / this.durationLimitSec) * 100))
        : this.target.length > 0
          ? Math.min(100, Math.round((this.cursor / this.target.length) * 100))
          : 0;

    const correctWords = countCorrectWords(this.target, this.states, this.cursor);

    return {
      wpm,
      rawWpm,
      cpm,
      accuracy,
      errors: this.errors,
      correctChars,
      totalTyped: this.cursor,
      correctWords,
      elapsedSec,
      remainingSec,
      progressPercent,
    };
  }
}
