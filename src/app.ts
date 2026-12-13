import {
  CODE_SNIPPETS,
  DEFAULT_CUSTOM_TEXT,
  ZABIT_EXAMS,
  getLessonsForLayout,
  getSnippetsForLanguage,
} from "./data/content";
import { FINGER_META, LAYOUTS, findKeyForChar, resolveVirtualChar } from "./data/layouts";
import { buildWeakKeyDrill, generateTurkishWordText } from "./data/words";
import { keyAudio } from "./lib/audio";
import { TypingEngine, getPacerCharIndex, normalizePracticeText } from "./lib/engine";
import {
  buildBackupPayload,
  clearAllHistory,
  clearKeyStatsForLayout,
  formatDayKey,
  getBestWpmForLayout,
  getTopMissedKeys,
  listKeyStats,
  listSessions,
  loadPrefs,
  recordCompletedSession,
  restoreBackupPayload,
  savePrefs,
  validateBackupPayload,
} from "./lib/storage";
import {
  applyThemePreset,
  getInitialThemePreset,
  toggleLightDarkPreset,
} from "./lib/theme";
import {
  BOZKIREDU_WORDMARK_SVG,
  ICON_CONTRAST,
  ICON_RESET,
  ICON_SETTINGS,
  ICON_VOLUME_OFF,
  ICON_VOLUME_ON,
} from "./components/icons";
import { buildSessionTimelineSvg, renderDailyProgressChart } from "./components/progressChart";
import { SettingsModal } from "./components/settingsModal";
import { SvgKeyboardView } from "./components/svgKeyboard";
import type {
  CodeLanguage,
  ExamDurationSec,
  KeyErrorStat,
  LayoutId,
  PacerMode,
  SessionRecord,
  StudyMode,
  ThemePresetId,
  UserPrefs,
  WordCountTarget,
  WordDurationSec,
  WordPoolId,
  WordTestKind,
} from "./types/klavye";

interface ActiveExercise {
  subId: string;
  title: string;
  badge: string;
  text: string;
  durationLimitSec: number | null;
  isCode: boolean;
  targetInfo: string;
}

const MODE_META: Record<StudyMode, { label: string; headingLight: string; headingEm: string; subtitle: string }> = {
  words: {
    label: "Hız Testi",
    headingLight: "Türkçe yaygın ",
    headingEm: "kelime hız testi",
    subtitle: "Türkçe 200 ve 500 kelime havuzuyla süreli veya kelime bazlı hız ölç, zayıf tuşlarınla otomatik antrenman yap.",
  },
  lessons: {
    label: "On Parmak",
    headingLight: "Kademeli ",
    headingEm: "on parmak dersleri",
    subtitle: "Temel sıra, üst-alt sıra ve noktalama adımlarını parmak bölgeleriyle kalıcı kas hafızasına dönüştür.",
  },
  zabit: {
    label: "Zabıt Kâtipliği",
    headingLight: "Zabıt Kâtipliği ",
    headingEm: "resmî metin sınavı",
    subtitle: "1 veya 3 dakikalık süreli resmî metin provası ile 90 net kelime barajını çevrimdışı ölç.",
  },
  code: {
    label: "Kod Yazma",
    headingLight: "Python, JS ve SQL ",
    headingEm: "kod yazma hızı",
    subtitle: "Süslü parantez, operatör ve girinti alışkanlığını gerçek kod parçaları üzerinde hızlandır.",
  },
  custom: {
    label: "Özel Metin",
    headingLight: "Kendi metninle ",
    headingEm: "hız çalışması",
    subtitle: "Ders notunu, dilekçe taslağını veya kod bloğunu yapıştırıp anında WPM ve hata analizi al.",
  },
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export class KlavyeApp {
  private root: HTMLElement;
  private prefs: UserPrefs;
  private themePreset: ThemePresetId;
  private sessions: SessionRecord[] = [];
  private keyStats: KeyErrorStat[] = [];

  private exercise!: ActiveExercise;
  private engine!: TypingEngine;
  private charSpans: HTMLSpanElement[] = [];
  private tickTimerId: number | null = null;
  private sessionSaved = false;
  private pacerCharIdx: number | null = null;
  private lastTabPressedAt = 0;

  private keyboardView!: SvgKeyboardView;
  private settingsModal!: SettingsModal;

  // Cached hot-path DOM refs for sub-millisecond keystrokes
  private wpmEl!: HTMLElement;
  private cpmEl!: HTMLElement;
  private accEl!: HTMLElement;
  private errEl!: HTMLElement;
  private timeEl!: HTMLElement;
  private timeLabelEl!: HTMLElement;
  private progressFillEl!: HTMLElement;
  private textEl!: HTMLElement;
  private stageEl!: HTMLElement;
  private captureInput!: HTMLInputElement;
  private resultBoxEl!: HTMLElement;
  private fingerCueEl!: HTMLElement;
  private pacerCueEl!: HTMLElement;
  private pacerSelectEl!: HTMLSelectElement;
  private subbarEl!: HTMLElement;
  private titleEl!: HTMLElement;
  private subtitleEl!: HTMLElement;
  private exerciseMetaEl!: HTMLElement;
  private deckTitleEl!: HTMLElement;
  private chartContainerEl!: HTMLElement;
  private chartSubtitleEl!: HTMLElement;
  private missedContainerEl!: HTMLElement;
  private historyContainerEl!: HTMLElement;
  private liveAnnouncerEl!: HTMLElement;
  private soundBtnEl!: HTMLButtonElement;
  private fingerToggleEl!: HTMLButtonElement;
  private heatToggleEl!: HTMLButtonElement;
  private remapToggleEl!: HTMLButtonElement;

  constructor(root: HTMLElement) {
    this.root = root;
    this.prefs = loadPrefs();
    this.themePreset = getInitialThemePreset();
    this.applyRuntimeFlags();
    applyThemePreset(this.themePreset, false);
  }

  async init(): Promise<void> {
    this.renderShell();
    this.cacheRefs();

    this.keyboardView = new SvgKeyboardView(
      this.root.querySelector("#kb-svg-shell")!,
      this.prefs.layout,
      this.prefs.showFingerZones,
      this.prefs.showHeatmap
    );

    this.settingsModal = new SettingsModal({
      getTheme: () => this.themePreset,
      getPrefs: () => this.prefs,
      getSessionCount: () => this.sessions.length,
      onSelectTheme: (preset) => {
        this.themePreset = preset;
        applyThemePreset(preset, true);
      },
      onUpdatePrefs: (patch) => this.updatePrefs(patch),
      onExportJson: () => this.exportBackupJson(),
      onImportJson: (file) => this.importBackupJson(file),
      onResetHeatmap: async () => {
        this.keyStats = await clearKeyStatsForLayout(this.prefs.layout);
        this.syncHeatmapAndAnalytics();
      },
      onResetAllHistory: async () => {
        await clearAllHistory();
        this.sessions = [];
        this.keyStats = [];
        this.updatePrefs({ completedLessons: [] });
        this.syncHeatmapAndAnalytics();
      },
    });

    this.bindGlobalEvents();
    this.loadActiveExercise();

    // Load IndexedDB records asynchronously without blocking initial paint
    const [sessions, keyStats] = await Promise.all([listSessions(), listKeyStats()]);
    this.sessions = sessions;
    this.keyStats = keyStats;
    this.syncHeatmapAndAnalytics();
    this.renderSubbar();
  }

  private applyRuntimeFlags(): void {
    const root = document.documentElement;
    if (this.prefs.animationsEnabled) {
      delete root.dataset.animations;
    } else {
      root.dataset.animations = "off";
    }
    if (this.prefs.visualEffectsEnabled) {
      delete root.dataset.effects;
    } else {
      root.dataset.effects = "off";
    }
  }

  private updatePrefs(patch: Partial<UserPrefs>): void {
    const prevLayout = this.prefs.layout;
    this.prefs = { ...this.prefs, ...patch };
    savePrefs(this.prefs);
    this.applyRuntimeFlags();
    this.syncHeaderControls();

    if (patch.layout && patch.layout !== prevLayout) {
      this.keyboardView.renderLayout(this.prefs.layout);
      this.loadActiveExercise();
      this.syncHeatmapAndAnalytics();
    } else {
      this.keyboardView.setFingerZones(this.prefs.showFingerZones);
      this.keyboardView.setHeatmapVisible(this.prefs.showHeatmap);
    }
  }

  private renderShell(): void {
    const layoutInfo = LAYOUTS[this.prefs.layout];
    this.root.innerHTML = `
      <header class="glass-header">
        <div class="container header-inner">
          <a href="#typing-stage" class="brand-group" aria-label="BozkırEdu Klavye ana ekran">
            ${BOZKIREDU_WORDMARK_SVG}
            <span class="brand-tag">Klavye</span>
          </a>

          <nav class="mode-nav" role="tablist" aria-label="Çalışma modları">
            ${(["words", "lessons", "zabit", "code", "custom"] as StudyMode[])
              .map(
                (m) =>
                  `<button type="button" class="mode-tab" role="tab" data-mode="${m}" aria-selected="${this.prefs.mode === m}">${MODE_META[m].label}</button>`
              )
              .join("")}
          </nav>

          <div class="header-actions">
            <div class="layout-switch" role="group" aria-label="Klavye düzeni">
              <button type="button" class="layout-opt" data-layout="tr-f" aria-pressed="${this.prefs.layout === "tr-f"}" title="TS 2117 Türkçe F Klavye">TR-F</button>
              <button type="button" class="layout-opt" data-layout="tr-q" aria-pressed="${this.prefs.layout === "tr-q"}" title="Türkçe Q Klavye">TR-Q</button>
            </div>
            <button type="button" id="btn-sound-toggle" class="btn btn-subtle btn-icon" aria-label="Tuş sesini aç veya kapat" aria-pressed="${this.prefs.soundEnabled}" title="Tuş sesi">
              ${this.prefs.soundEnabled ? ICON_VOLUME_ON : ICON_VOLUME_OFF}
            </button>
            <button type="button" id="btn-open-settings" class="btn btn-subtle" title="10 Tema, ses ve JSON yedek">
              ${ICON_SETTINGS}
              <span>Ayarlar</span>
            </button>
            <button type="button" id="btn-theme-toggle" class="btn btn-subtle btn-icon" aria-label="Açık ve koyu tema arasında geç" title="Hızlı tema değiştir">
              ${ICON_CONTRAST}
            </button>
          </div>
        </div>
      </header>

      <main class="container main-studio">
        <section class="studio-intro" aria-label="Çalışma başlığı">
          <div>
            <h1 id="studio-title" class="studio-title"></h1>
            <p id="studio-subtitle" class="studio-subtitle"></p>
          </div>
          <div class="studio-badges">
            <span class="chip">Çevrimdışı PWA</span>
            <span class="chip">Reklamsız · Sunucusuz</span>
            <span class="chip font-mono" id="header-layout-badge">${layoutInfo.shortName} · ${layoutInfo.standard}</span>
          </div>
        </section>

        <section id="mode-subbar" class="surface-card subbar" aria-label="Mod seçenekleri"></section>

        <section class="panel-frame typing-deck" aria-label="Yazma stüdyosu">
          <div class="telemetry-bar" aria-label="Canlı hız ve doğruluk ölçümleri">
            <div class="metric-cell">
              <span id="metric-wpm" class="metric-value tabular-nums">0</span>
              <span class="metric-label">WPM (kelime/dk)</span>
            </div>
            <div class="metric-cell">
              <span id="metric-cpm" class="metric-value tabular-nums">0</span>
              <span class="metric-label">CPM (karakter/dk)</span>
            </div>
            <div class="metric-cell">
              <span id="metric-acc" class="metric-value tabular-nums">%100</span>
              <span class="metric-label">Doğruluk</span>
            </div>
            <div class="metric-cell">
              <span id="metric-err" class="metric-value tabular-nums">0</span>
              <span class="metric-label">Hata</span>
            </div>
            <div class="metric-cell">
              <span id="metric-time" class="metric-value tabular-nums font-mono">00:00</span>
              <span id="metric-time-label" class="metric-label">Süre</span>
            </div>
            <div class="telemetry-actions">
              <button type="button" id="btn-restart" class="btn btn-subtle" title="Oturumu sıfırla (Esc)">
                ${ICON_RESET}
                <span>Sıfırla</span>
              </button>
              <button type="button" id="btn-next-item" class="btn btn-ink">Sonraki</button>
            </div>
          </div>

          <div class="progress-track" aria-hidden="true">
            <div id="typing-progress-fill" class="progress-fill"></div>
          </div>

          <div id="typing-stage" class="typing-stage" tabindex="0" role="region" aria-label="Metin yazma alanı">
            <input
              id="typing-capture"
              class="hidden-capture"
              type="text"
              autocomplete="off"
              autocorrect="off"
              autocapitalize="off"
              spellcheck="false"
              aria-label="Klavye giriş alanı"
            />
            <div class="typing-meta-row">
              <span id="exercise-meta" class="font-mono"></span>
              <div class="subbar-group">
                <span id="pacer-cue" class="chip tabular-nums" hidden></span>
                <label class="sr-only" for="pacer-select">Tempo imleci seçimi</label>
                <select id="pacer-select" class="pacer-select" aria-label="Tempo imleci">
                  <option value="off">Tempo: Kapalı</option>
                  <option value="pb">Tempo: Kendi Rekorum</option>
                  <option value="zabit">Tempo: Zabıt Barajı (35 WPM)</option>
                  <option value="60">Tempo: 60 WPM</option>
                  <option value="85">Tempo: 85 WPM</option>
                </select>
                <span id="finger-cue" class="chip"></span>
              </div>
            </div>

            <div class="typing-text-wrap">
              <p id="typing-text" class="typing-text" aria-live="off"></p>
            </div>

            <div id="result-banner-slot" hidden></div>

            <div class="stage-hint-bar">
              <span class="focus-pill">
                <span class="focus-dot" aria-hidden="true"></span>
                <span>Yazmaya başlamak için alana tıkla ve doğrudan tuşlara bas.</span>
              </span>
              <span>
                <kbd class="kbd-cap">Tab</kbd> + <kbd class="kbd-cap">Enter</kbd> yeni metin · <kbd class="kbd-cap">Esc</kbd> sıfırlar · <kbd class="kbd-cap">Backspace</kbd> geri alır
              </span>
            </div>
          </div>
        </section>

        <section class="panel-frame keyboard-deck" aria-label="Canlı ekran klavyesi ve hata ısı haritası">
          <div class="deck-header">
            <div class="deck-title-group">
              <h2 id="deck-title" class="deck-title"></h2>
              <span id="deck-home-hint" class="chip"></span>
            </div>
            <div class="deck-controls">
              <button type="button" id="btn-toggle-fingers" class="btn ${this.prefs.showFingerZones ? "btn-ink" : "btn-subtle"}" aria-pressed="${this.prefs.showFingerZones}">
                Parmak Bölgeleri
              </button>
              <button type="button" id="btn-toggle-heatmap" class="btn ${this.prefs.showHeatmap ? "btn-ink" : "btn-subtle"}" aria-pressed="${this.prefs.showHeatmap}">
                Hata Isı Haritası
              </button>
              <button type="button" id="btn-toggle-remap" class="btn ${this.prefs.virtualRemap ? "btn-ink" : "btn-subtle"}" aria-pressed="${this.prefs.virtualRemap}" title="Fiziksel klavyen Q olsa bile seçili F veya Q harflerini üretir">
                Sanal F/Q Eşleme
              </button>
            </div>
          </div>

          <div id="kb-svg-shell" class="kb-svg-shell"></div>

          <div class="kb-legend">
            <div class="finger-dots" aria-label="Parmak bölgesi renk açıklaması">
              <span class="finger-dot-item"><span class="finger-swatch" style="background:var(--f-lp-bg);border-color:var(--f-lp-bd)"></span>Sol Serçe</span>
              <span class="finger-dot-item"><span class="finger-swatch" style="background:var(--f-lr-bg);border-color:var(--f-lr-bd)"></span>Sol Yüzük</span>
              <span class="finger-dot-item"><span class="finger-swatch" style="background:var(--f-lm-bg);border-color:var(--f-lm-bd)"></span>Sol Orta</span>
              <span class="finger-dot-item"><span class="finger-swatch" style="background:var(--f-li-bg);border-color:var(--f-li-bd)"></span>Sol İşaret</span>
              <span class="finger-dot-item"><span class="finger-swatch" style="background:var(--f-ri-bg);border-color:var(--f-ri-bd)"></span>Sağ İşaret</span>
              <span class="finger-dot-item"><span class="finger-swatch" style="background:var(--f-rm-bg);border-color:var(--f-rm-bd)"></span>Sağ Orta</span>
              <span class="finger-dot-item"><span class="finger-swatch" style="background:var(--f-rr-bg);border-color:var(--f-rr-bd)"></span>Sağ Yüzük</span>
              <span class="finger-dot-item"><span class="finger-swatch" style="background:var(--f-rp-bg);border-color:var(--f-rp-bd)"></span>Sağ Serçe</span>
            </div>
            <span>Sıradaki tuş ters kontrastla, hatalı tuşlar ısı haritasında sayı rozetiyle gösterilir.</span>
          </div>
        </section>

        <section class="analytics-grid" aria-label="Günlük gelişim ve hata analizi">
          <article class="panel-frame analytics-card">
            <div class="card-head">
              <div>
                <h2 class="card-title">Günlük Gelişim Grafiği</h2>
                <p id="chart-subtitle" class="card-subtitle">Kayıtlı oturumlar yükleniyor</p>
              </div>
              <div class="subbar-group">
                <span class="chip">Düz çizgi: WPM</span>
                <span class="chip">Kesikli çizgi: Doğruluk %</span>
              </div>
            </div>
            <div id="daily-chart-slot"></div>
          </article>

          <article class="panel-frame analytics-card">
            <div class="card-head">
              <div>
                <h2 class="card-title">Tuş Hata Özeti ve Son Oturumlar</h2>
                <p class="card-subtitle">IndexedDB üzerinde saklanan yerel kayıtlar</p>
              </div>
              <button type="button" id="btn-quick-backup" class="btn btn-subtle">JSON Yedek</button>
            </div>

            <div>
              <div class="card-head" style="margin-bottom:0.5rem">
                <h3 style="margin:0;font-size:0.8rem;color:var(--ink-secondary)">En Çok Hata Yapılan Tuşlar</h3>
                <button type="button" id="btn-practice-weak" class="btn btn-subtle" style="min-height:1.75rem;font-size:0.74rem;padding:0 0.6rem">
                  Hatalı Tuşlarımla Çalış
                </button>
              </div>
              <div id="missed-keys-slot"></div>
            </div>

            <div>
              <h3 style="margin:0 0 0.5rem;font-size:0.8rem;color:var(--ink-secondary)">Son Tamamlanan Çalışmalar</h3>
              <div id="recent-history-slot"></div>
            </div>
          </article>
        </section>
      </main>

      <footer class="site-footer">
        <div class="container footer-inner">
          <div>
            <strong>BozkırEdu Klavye</strong> · Geliştirici: Deniz Çınar Güven (BozkırAI / BozkırEdu) · MIT Lisansı
          </div>
          <div class="footer-links">
            <a href="https://bozkiredu.org" target="_blank" rel="noopener noreferrer">bozkiredu.org</a>
            <a href="https://mtal.bozkiredu.org" target="_blank" rel="noopener noreferrer">mtal.bozkiredu.org</a>
            <a href="https://github.com/BozkirAI/klavye" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
        </div>
      </footer>

      <div id="live-announcer" class="sr-only" aria-live="polite" aria-atomic="true"></div>
    `;
  }

  private cacheRefs(): void {
    this.wpmEl = this.root.querySelector("#metric-wpm")!;
    this.cpmEl = this.root.querySelector("#metric-cpm")!;
    this.accEl = this.root.querySelector("#metric-acc")!;
    this.errEl = this.root.querySelector("#metric-err")!;
    this.timeEl = this.root.querySelector("#metric-time")!;
    this.timeLabelEl = this.root.querySelector("#metric-time-label")!;
    this.progressFillEl = this.root.querySelector("#typing-progress-fill")!;
    this.textEl = this.root.querySelector("#typing-text")!;
    this.stageEl = this.root.querySelector("#typing-stage")!;
    this.captureInput = this.root.querySelector("#typing-capture")!;
    this.resultBoxEl = this.root.querySelector("#result-banner-slot")!;
    this.fingerCueEl = this.root.querySelector("#finger-cue")!;
    this.pacerCueEl = this.root.querySelector("#pacer-cue")!;
    this.pacerSelectEl = this.root.querySelector("#pacer-select")!;
    this.subbarEl = this.root.querySelector("#mode-subbar")!;
    this.titleEl = this.root.querySelector("#studio-title")!;
    this.subtitleEl = this.root.querySelector("#studio-subtitle")!;
    this.exerciseMetaEl = this.root.querySelector("#exercise-meta")!;
    this.deckTitleEl = this.root.querySelector("#deck-title")!;
    this.chartContainerEl = this.root.querySelector("#daily-chart-slot")!;
    this.chartSubtitleEl = this.root.querySelector("#chart-subtitle")!;
    this.missedContainerEl = this.root.querySelector("#missed-keys-slot")!;
    this.historyContainerEl = this.root.querySelector("#recent-history-slot")!;
    this.liveAnnouncerEl = this.root.querySelector("#live-announcer")!;
    this.soundBtnEl = this.root.querySelector("#btn-sound-toggle")!;
    this.fingerToggleEl = this.root.querySelector("#btn-toggle-fingers")!;
    this.heatToggleEl = this.root.querySelector("#btn-toggle-heatmap")!;
    this.remapToggleEl = this.root.querySelector("#btn-toggle-remap")!;
  }

  private bindGlobalEvents(): void {
    // Mode tabs
    this.root.querySelectorAll<HTMLButtonElement>(".mode-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.mode as StudyMode;
        if (mode === this.prefs.mode) {
          if (mode !== "custom") this.focusStage();
          return;
        }
        this.updatePrefs({ mode });
        this.loadActiveExercise();
        if (mode !== "custom") {
          this.focusStage();
        }
      });
    });

    // Layout toggle (TR-F / TR-Q)
    this.root.querySelectorAll<HTMLButtonElement>(".layout-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        const layout = btn.dataset.layout as LayoutId;
        if (layout !== this.prefs.layout) {
          this.updatePrefs({ layout });
          this.announce(`${LAYOUTS[layout].name} seçildi.`);
        }
        if (this.prefs.mode !== "custom") this.focusStage();
      });
    });

    // Sound quick toggle
    this.soundBtnEl.addEventListener("click", () => {
      const next = !this.prefs.soundEnabled;
      this.updatePrefs({ soundEnabled: next });
      if (next) keyAudio.playKey(this.prefs.soundProfile, "ok");
      this.announce(next ? "Tuş sesi açıldı." : "Tuş sesi kapatıldı.");
      if (this.prefs.mode !== "custom") this.focusStage();
    });

    // Settings dialog trigger
    const settingsBtn = this.root.querySelector<HTMLButtonElement>("#btn-open-settings")!;
    settingsBtn.addEventListener("click", () => this.settingsModal.open(settingsBtn));
    this.root.querySelector("#btn-quick-backup")?.addEventListener("click", () => {
      this.exportBackupJson();
    });

    // Quick Light/Dark contrast toggle
    this.root.querySelector("#btn-theme-toggle")?.addEventListener("click", () => {
      this.themePreset = toggleLightDarkPreset(this.themePreset);
      applyThemePreset(this.themePreset, true);
    });

    // Pacer selector
    this.pacerSelectEl.addEventListener("change", () => {
      const next = this.pacerSelectEl.value as PacerMode;
      this.updatePrefs({ pacerMode: next });
      this.updatePacerMarker();
      if (this.prefs.mode !== "custom") this.focusStage();
    });

    // Weak-key auto drill trigger from Missed Keys card
    this.root.querySelector("#btn-practice-weak")?.addEventListener("click", () => {
      this.updatePrefs({ mode: "words", wordPool: "weak-keys", wordTestKind: "count", wordCountTarget: 25 });
      this.loadActiveExercise();
      this.stageEl.scrollIntoView({ behavior: "smooth", block: "center" });
      this.focusStage();
    });

    // Restart & Next
    this.root.querySelector("#btn-restart")?.addEventListener("click", () => {
      this.resetCurrentExercise();
      this.focusStage();
    });
    this.root.querySelector("#btn-next-item")?.addEventListener("click", () => {
      this.goToNextExercise();
      this.focusStage();
    });

    // Keyboard deck overlays
    this.fingerToggleEl.addEventListener("click", () => {
      this.updatePrefs({ showFingerZones: !this.prefs.showFingerZones });
      if (this.prefs.mode !== "custom") this.focusStage();
    });
    this.heatToggleEl.addEventListener("click", () => {
      this.updatePrefs({ showHeatmap: !this.prefs.showHeatmap });
      this.keyboardView.updateHeatmap(this.keyStats, this.engine.keyErrors);
      if (this.prefs.mode !== "custom") this.focusStage();
    });
    this.remapToggleEl.addEventListener("click", () => {
      this.updatePrefs({ virtualRemap: !this.prefs.virtualRemap });
      this.announce(
        this.prefs.virtualRemap
          ? "Sanal F ve Q tuş eşleme açıldı."
          : "Sanal F ve Q tuş eşleme kapatıldı."
      );
      if (this.prefs.mode !== "custom") this.focusStage();
    });

    // Focus handling for typing stage
    this.stageEl.addEventListener("click", () => this.focusStage());
    this.captureInput.addEventListener("focus", () => this.stageEl.classList.add("is-focused"));
    this.captureInput.addEventListener("blur", () => this.stageEl.classList.remove("is-focused"));
    this.stageEl.addEventListener("focus", () => this.focusStage());

    // Zero-latency hardware keyboard capture
    window.addEventListener("keydown", (e) => this.handleKeyDown(e));

    // Soft-keyboard fallback for mobile touch devices
    this.captureInput.addEventListener("input", () => {
      const value = this.captureInput.value;
      if (!value) return;
      this.captureInput.value = "";
      for (const ch of value) {
        this.processChar(ch, null);
      }
    });
  }

  private focusStage(): void {
    this.captureInput.focus({ preventScroll: true });
    this.stageEl.classList.add("is-focused");
  }

  private announce(message: string): void {
    this.liveAnnouncerEl.textContent = message;
  }

  private syncHeaderControls(): void {
    const layoutInfo = LAYOUTS[this.prefs.layout];
    this.root.querySelectorAll<HTMLButtonElement>(".mode-tab").forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.dataset.mode === this.prefs.mode));
    });
    this.root.querySelectorAll<HTMLButtonElement>(".layout-opt").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.layout === this.prefs.layout));
    });
    const badge = this.root.querySelector("#header-layout-badge");
    if (badge) badge.textContent = `${layoutInfo.shortName} · ${layoutInfo.standard}`;

    this.soundBtnEl.innerHTML = this.prefs.soundEnabled ? ICON_VOLUME_ON : ICON_VOLUME_OFF;
    this.soundBtnEl.setAttribute("aria-pressed", String(this.prefs.soundEnabled));

    this.fingerToggleEl.className = `btn ${this.prefs.showFingerZones ? "btn-ink" : "btn-subtle"}`;
    this.fingerToggleEl.setAttribute("aria-pressed", String(this.prefs.showFingerZones));

    this.heatToggleEl.className = `btn ${this.prefs.showHeatmap ? "btn-ink" : "btn-subtle"}`;
    this.heatToggleEl.setAttribute("aria-pressed", String(this.prefs.showHeatmap));

    this.remapToggleEl.className = `btn ${this.prefs.virtualRemap ? "btn-ink" : "btn-subtle"}`;
    this.remapToggleEl.setAttribute("aria-pressed", String(this.prefs.virtualRemap));

    this.pacerSelectEl.value = this.prefs.pacerMode;

    this.deckTitleEl.textContent = `${layoutInfo.name} (${layoutInfo.standard})`;
    const hint = this.root.querySelector("#deck-home-hint");
    if (hint) hint.textContent = layoutInfo.homeRowHint;
  }

  private resolveActiveExercise(): ActiveExercise {
    if (this.prefs.mode === "words") {
      if (this.prefs.wordPool === "weak-keys") {
        const count = this.prefs.wordTestKind === "time" ? 120 : this.prefs.wordCountTarget;
        const drill = buildWeakKeyDrill(this.keyStats, this.prefs.layout, count);
        const duration = this.prefs.wordTestKind === "time" ? this.prefs.wordDurationSec : null;
        return {
          subId: `weak-keys-${this.prefs.layout}`,
          title: drill.usedFallback
            ? "Türkçe Özel Harf Antrenmanı"
            : `Zayıf Tuş Antrenmanı (${drill.focusLabels.join(", ")})`,
          badge: "Hız Testi · Zayıf Tuşlar",
          text: drill.text,
          durationLimitSec: duration,
          isCode: false,
          targetInfo: drill.usedFallback
            ? "Henüz hata kaydı yok · Ğ Ü Ş I Ö Ç odak"
            : `Isı haritası odak tuşları: ${drill.focusLabels.join(" ")}`,
        };
      }

      const isTimed = this.prefs.wordTestKind === "time";
      const wordCount = isTimed
        ? Math.max(90, Math.round((this.prefs.wordDurationSec / 60) * 190))
        : this.prefs.wordCountTarget;
      const poolLabel = this.prefs.wordPool === "tr-500" ? "Türkçe 500" : "Türkçe 200";
      const modeDetail = isTimed
        ? `${this.prefs.wordDurationSec} saniye`
        : `${this.prefs.wordCountTarget} kelime`;
      const extras = [
        this.prefs.wordPunctuation ? "Noktalama" : null,
        this.prefs.wordNumbers ? "Rakamlar" : null,
      ].filter(Boolean);

      return {
        subId: `words-${this.prefs.wordPool}-${isTimed ? `${this.prefs.wordDurationSec}s` : `${this.prefs.wordCountTarget}w`}`,
        title: `${poolLabel} (${modeDetail})`,
        badge: `Hız Testi · ${poolLabel}`,
        text: generateTurkishWordText({
          pool: this.prefs.wordPool,
          wordCount,
          punctuation: this.prefs.wordPunctuation,
          numbers: this.prefs.wordNumbers,
        }),
        durationLimitSec: isTimed ? this.prefs.wordDurationSec : null,
        isCode: false,
        targetInfo: extras.length > 0 ? extras.join(" + ") : "Rastgele tekrarsız akış",
      };
    }

    if (this.prefs.mode === "lessons") {
      const lessons = getLessonsForLayout(this.prefs.layout);
      const selected =
        lessons.find((l) => l.id === this.prefs.lessonIdByLayout[this.prefs.layout]) ??
        lessons[0]!;
      return {
        subId: selected.id,
        title: selected.title,
        badge: `${selected.stageLabel} · Ders ${selected.order}/${lessons.length}`,
        text: normalizePracticeText(selected.text, false),
        durationLimitSec: null,
        isCode: false,
        targetInfo: `Hedef: ${selected.targetWpm} WPM · %${selected.targetAccuracy} doğruluk`,
      };
    }

    if (this.prefs.mode === "zabit") {
      const exam = ZABIT_EXAMS.find((e) => e.id === this.prefs.examTextId) ?? ZABIT_EXAMS[0]!;
      const minLabel = this.prefs.examDurationSec === 60 ? "1 Dakika" : "3 Dakika";
      const threshold = this.prefs.examDurationSec === 180 ? "90 net kelime barajı" : "30 net kelime hedefi";
      return {
        subId: `${exam.id}-${this.prefs.examDurationSec}s`,
        title: exam.title,
        badge: `Zabıt Kâtipliği · ${minLabel}`,
        text: normalizePracticeText(exam.text, false),
        durationLimitSec: this.prefs.examDurationSec,
        isCode: false,
        targetInfo: `${exam.category} · ${threshold}`,
      };
    }

    if (this.prefs.mode === "code") {
      const snippets = getSnippetsForLanguage(this.prefs.codeLanguage);
      const snippet =
        snippets.find((s) => s.id === this.prefs.codeSnippetId) ?? snippets[0]!;
      const langLabel =
        snippet.language === "python"
          ? "Python"
          : snippet.language === "javascript"
            ? "JavaScript"
            : "SQL";
      return {
        subId: snippet.id,
        title: snippet.title,
        badge: `Kod Yazma · ${langLabel}`,
        text: normalizePracticeText(snippet.text, true),
        durationLimitSec: null,
        isCode: true,
        targetInfo: snippet.summary,
      };
    }

    const cleaned = normalizePracticeText(this.prefs.customText || DEFAULT_CUSTOM_TEXT, true);
    const safeText = cleaned.length >= 10 ? cleaned : DEFAULT_CUSTOM_TEXT;
    return {
      subId: "custom-text",
      title: "Özel Metin Çalışması",
      badge: "Özel Metin",
      text: safeText,
      durationLimitSec: null,
      isCode: safeText.includes("\n"),
      targetInfo: `${safeText.length} karakter`,
    };
  }

  private renderSubbar(): void {
    const modeInfo = MODE_META[this.prefs.mode];
    this.titleEl.innerHTML = `<span class="brand-light">${modeInfo.headingLight}</span><span class="brand-emphasis">${modeInfo.headingEm}</span>`;
    this.subtitleEl.textContent = modeInfo.subtitle;
    this.syncHeaderControls();

    if (this.prefs.mode === "words") {
      const pools: { id: WordPoolId; label: string }[] = [
        { id: "tr-200", label: "Türkçe 200" },
        { id: "tr-500", label: "Türkçe 500" },
        { id: "weak-keys", label: "Zayıf Tuşlar" },
      ];
      const durations: WordDurationSec[] = [15, 30, 60];
      const counts: WordCountTarget[] = [25, 50, 100];
      const isWeak = this.prefs.wordPool === "weak-keys";

      this.subbarEl.innerHTML = `
        <div class="subbar-row">
          <div class="subbar-group" role="group" aria-label="Kelime havuzu">
            ${pools
              .map(
                (p) =>
                  `<button type="button" class="btn ${this.prefs.wordPool === p.id ? "btn-ink" : "btn-subtle"}" data-word-pool="${p.id}" aria-pressed="${this.prefs.wordPool === p.id}">${p.label}</button>`
              )
              .join("")}
          </div>

          <div class="subbar-group" role="group" aria-label="Test türü ve süre">
            ${durations
              .map((sec) => {
                const active = this.prefs.wordTestKind === "time" && this.prefs.wordDurationSec === sec;
                return `<button type="button" class="lesson-chip" data-word-time="${sec}" aria-pressed="${active}">${sec} sn</button>`;
              })
              .join("")}
            ${counts
              .map((cnt) => {
                const active = this.prefs.wordTestKind === "count" && this.prefs.wordCountTarget === cnt;
                return `<button type="button" class="lesson-chip" data-word-count="${cnt}" aria-pressed="${active}">${cnt} kelime</button>`;
              })
              .join("")}
          </div>
        </div>

        <div class="subbar-row">
          <div class="subbar-group" role="group" aria-label="Ek seçenekler">
            <button type="button" class="lesson-chip" data-word-toggle="wordPunctuation" aria-pressed="${this.prefs.wordPunctuation}" ${isWeak ? "disabled" : ""}>Noktalama</button>
            <button type="button" class="lesson-chip" data-word-toggle="wordNumbers" aria-pressed="${this.prefs.wordNumbers}" ${isWeak ? "disabled" : ""}>Rakamlar</button>
          </div>
          <button type="button" class="btn btn-subtle" id="btn-shuffle-words">Yeni Karışım (Tab + Enter)</button>
        </div>
      `;

      this.subbarEl.querySelectorAll<HTMLButtonElement>("[data-word-pool]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.updatePrefs({ wordPool: btn.dataset.wordPool as WordPoolId });
          this.loadActiveExercise();
          this.focusStage();
        });
      });
      this.subbarEl.querySelectorAll<HTMLButtonElement>("[data-word-time]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.updatePrefs({
            wordTestKind: "time" as WordTestKind,
            wordDurationSec: Number(btn.dataset.wordTime) as WordDurationSec,
          });
          this.loadActiveExercise();
          this.focusStage();
        });
      });
      this.subbarEl.querySelectorAll<HTMLButtonElement>("[data-word-count]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.updatePrefs({
            wordTestKind: "count" as WordTestKind,
            wordCountTarget: Number(btn.dataset.wordCount) as WordCountTarget,
          });
          this.loadActiveExercise();
          this.focusStage();
        });
      });
      this.subbarEl.querySelectorAll<HTMLButtonElement>("[data-word-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.dataset.wordToggle as "wordPunctuation" | "wordNumbers";
          this.updatePrefs({ [key]: !this.prefs[key] });
          this.loadActiveExercise();
          this.focusStage();
        });
      });
      this.subbarEl.querySelector("#btn-shuffle-words")?.addEventListener("click", () => {
        this.loadActiveExercise();
        this.focusStage();
      });
      return;
    }

    if (this.prefs.mode === "lessons") {
      const lessons = getLessonsForLayout(this.prefs.layout);
      const activeId = this.exercise.subId;
      const doneSet = new Set(this.prefs.completedLessons);

      this.subbarEl.innerHTML = `
        <div class="subbar-row">
          <div class="subbar-group" role="group" aria-label="On parmak ders seçimi">
            ${lessons
              .map((l) => {
                const done = doneSet.has(l.id);
                return `<button type="button" class="lesson-chip" data-lesson-id="${l.id}" aria-pressed="${l.id === activeId}">
                  ${done ? `<span class="lesson-check" aria-hidden="true">✓</span>` : `<span class="font-mono" style="opacity:0.65">0${l.order}</span>`}
                  <span>${escapeHtml(l.stageLabel)}: ${escapeHtml(l.title.split(":")[0] ?? l.title)}</span>
                </button>`;
              })
              .join("")}
          </div>
          <span class="chip tabular-nums">${lessons.filter((l) => doneSet.has(l.id)).length}/${lessons.length} ders tamamlandı</span>
        </div>
      `;

      this.subbarEl.querySelectorAll<HTMLButtonElement>("[data-lesson-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.lessonId!;
          this.updatePrefs({
            lessonIdByLayout: {
              ...this.prefs.lessonIdByLayout,
              [this.prefs.layout]: id,
            },
          });
          this.loadActiveExercise();
          this.focusStage();
        });
      });
      return;
    }

    if (this.prefs.mode === "zabit") {
      this.subbarEl.innerHTML = `
        <div class="subbar-row">
          <div class="subbar-group" role="group" aria-label="Sınav süresi">
            <button type="button" class="btn ${this.prefs.examDurationSec === 60 ? "btn-ink" : "btn-subtle"}" data-duration="60" aria-pressed="${this.prefs.examDurationSec === 60}">1 Dakika (60 sn)</button>
            <button type="button" class="btn ${this.prefs.examDurationSec === 180 ? "btn-ink" : "btn-subtle"}" data-duration="180" aria-pressed="${this.prefs.examDurationSec === 180}">3 Dakika Resmî Sınav (180 sn)</button>
          </div>
          <span class="chip">Adalet Bakanlığı 3 dk barajı: 90 net kelime</span>
        </div>
        <div class="subbar-group" role="group" aria-label="Resmî sınav metni seçimi">
          ${ZABIT_EXAMS.map(
            (ex) =>
              `<button type="button" class="lesson-chip" data-exam-id="${ex.id}" aria-pressed="${ex.id === this.prefs.examTextId}">${escapeHtml(ex.title)}</button>`
          ).join("")}
        </div>
      `;

      this.subbarEl.querySelectorAll<HTMLButtonElement>("[data-duration]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sec = Number(btn.dataset.duration) as ExamDurationSec;
          this.updatePrefs({ examDurationSec: sec });
          this.loadActiveExercise();
          this.focusStage();
        });
      });
      this.subbarEl.querySelectorAll<HTMLButtonElement>("[data-exam-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.updatePrefs({ examTextId: btn.dataset.examId! });
          this.loadActiveExercise();
          this.focusStage();
        });
      });
      return;
    }

    if (this.prefs.mode === "code") {
      const langs: { id: CodeLanguage; label: string }[] = [
        { id: "python", label: "Python" },
        { id: "javascript", label: "JavaScript" },
        { id: "sql", label: "SQL" },
      ];
      const snippets = getSnippetsForLanguage(this.prefs.codeLanguage);

      this.subbarEl.innerHTML = `
        <div class="subbar-row">
          <div class="subbar-group" role="group" aria-label="Programlama dili seçimi">
            ${langs
              .map(
                (lang) =>
                  `<button type="button" class="btn ${this.prefs.codeLanguage === lang.id ? "btn-ink" : "btn-subtle"}" data-code-lang="${lang.id}" aria-pressed="${this.prefs.codeLanguage === lang.id}">${lang.label}</button>`
              )
              .join("")}
          </div>
          <span class="chip font-mono">Satır sonu: Enter · Girinti: Tab veya Space</span>
        </div>
        <div class="subbar-group" role="group" aria-label="Kod parçası seçimi">
          ${snippets
            .map(
              (sn) =>
                `<button type="button" class="lesson-chip" data-snippet-id="${sn.id}" aria-pressed="${sn.id === this.exercise.subId}">${escapeHtml(sn.title)}</button>`
            )
            .join("")}
        </div>
      `;

      this.subbarEl.querySelectorAll<HTMLButtonElement>("[data-code-lang]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const lang = btn.dataset.codeLang as CodeLanguage;
          const first = getSnippetsForLanguage(lang)[0]!;
          this.updatePrefs({ codeLanguage: lang, codeSnippetId: first.id });
          this.loadActiveExercise();
          this.focusStage();
        });
      });
      this.subbarEl.querySelectorAll<HTMLButtonElement>("[data-snippet-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.updatePrefs({ codeSnippetId: btn.dataset.snippetId! });
          this.loadActiveExercise();
          this.focusStage();
        });
      });
      return;
    }

    // Custom text mode
    this.subbarEl.innerHTML = `
      <div class="custom-editor">
        <label for="custom-text-input" class="pref-label">Kendi metnini yapıştır veya düzenle</label>
        <textarea id="custom-text-input" class="custom-textarea" rows="3" placeholder="Çalışmak istediğin metni buraya yapıştır...">${escapeHtml(this.prefs.customText)}</textarea>
        <div class="subbar-row">
          <span class="pref-desc">Metin yalnızca tarayıcında işlenir; sunucuya gönderilmez.</span>
          <div class="subbar-group">
            <button type="button" class="btn btn-subtle" id="btn-custom-sample">Örnek Metin</button>
            <button type="button" class="btn btn-ink" id="btn-custom-apply">Metni Yükle ve Başla</button>
          </div>
        </div>
      </div>
    `;

    const textarea = this.subbarEl.querySelector<HTMLTextAreaElement>("#custom-text-input")!;
    this.subbarEl.querySelector("#btn-custom-sample")?.addEventListener("click", () => {
      textarea.value = DEFAULT_CUSTOM_TEXT;
      this.updatePrefs({ customText: DEFAULT_CUSTOM_TEXT });
      this.loadActiveExercise();
    });
    this.subbarEl.querySelector("#btn-custom-apply")?.addEventListener("click", () => {
      const value = textarea.value.trim();
      if (value.length < 10) {
        this.announce("En az 10 karakterlik bir metin girmelisin.");
        textarea.focus();
        return;
      }
      this.updatePrefs({ customText: value });
      this.loadActiveExercise();
      this.focusStage();
    });
  }

  private loadActiveExercise(): void {
    this.stopTimer();
    this.pacerCharIdx = null;
    this.exercise = this.resolveActiveExercise();
    this.engine = new TypingEngine(
      this.exercise.text,
      this.prefs.layout,
      this.exercise.durationLimitSec
    );
    this.sessionSaved = false;

    this.renderSubbar();
    this.renderTypingText();
    this.resultBoxEl.hidden = true;
    this.resultBoxEl.innerHTML = "";
    this.exerciseMetaEl.textContent = `${this.exercise.badge} · ${this.exercise.title} · ${this.exercise.targetInfo}`;
    this.timeLabelEl.textContent =
      this.exercise.durationLimitSec !== null ? "Kalan Süre" : "Geçen Süre";

    this.updateTelemetryDisplay();
    this.updatePacerMarker();
    this.updateNextKeyCue();
    this.keyboardView.updateHeatmap(this.keyStats, this.engine.keyErrors);
  }

  private resetCurrentExercise(): void {
    this.loadActiveExercise();
    this.announce("Çalışma sıfırlandı.");
  }

  private goToNextExercise(): void {
    if (this.prefs.mode === "words") {
      this.loadActiveExercise();
      return;
    }

    if (this.prefs.mode === "lessons") {
      const lessons = getLessonsForLayout(this.prefs.layout);
      const idx = lessons.findIndex((l) => l.id === this.exercise.subId);
      const next = lessons[(idx + 1) % lessons.length]!;
      this.updatePrefs({
        lessonIdByLayout: {
          ...this.prefs.lessonIdByLayout,
          [this.prefs.layout]: next.id,
        },
      });
      this.loadActiveExercise();
      return;
    }

    if (this.prefs.mode === "zabit") {
      const idx = ZABIT_EXAMS.findIndex((e) => e.id === this.prefs.examTextId);
      const next = ZABIT_EXAMS[(idx + 1) % ZABIT_EXAMS.length]!;
      this.updatePrefs({ examTextId: next.id });
      this.loadActiveExercise();
      return;
    }

    if (this.prefs.mode === "code") {
      const idx = CODE_SNIPPETS.findIndex((s) => s.id === this.exercise.subId);
      const next = CODE_SNIPPETS[(idx + 1) % CODE_SNIPPETS.length]!;
      this.updatePrefs({ codeLanguage: next.language, codeSnippetId: next.id });
      this.loadActiveExercise();
      return;
    }

    this.resetCurrentExercise();
  }

  private renderTypingText(): void {
    this.textEl.classList.toggle("is-code", this.exercise.isCode);
    const frag = document.createDocumentFragment();
    this.charSpans = [];

    let atLineStart = true;
    for (let i = 0; i < this.engine.target.length; i += 1) {
      const ch = this.engine.target[i]!;
      const span = document.createElement("span");
      const isIndentSpace = this.exercise.isCode && atLineStart && ch === " ";
      if (isIndentSpace) {
        span.dataset.indent = "1";
      }
      span.className = `${i === 0 ? "ch ch-current" : "ch"}${isIndentSpace ? " ch-indent" : ""}`;
      if (ch === "\n") {
        const mark = document.createElement("span");
        mark.className = "ch-newline";
        mark.textContent = "↵";
        span.appendChild(mark);
        span.appendChild(document.createTextNode("\n"));
        atLineStart = true;
      } else {
        span.textContent = ch;
        if (ch !== " ") atLineStart = false;
      }
      frag.appendChild(span);
      this.charSpans.push(span);
    }

    this.textEl.replaceChildren(frag);
    const wrap = this.textEl.parentElement;
    if (wrap) wrap.scrollTop = 0;
  }

  private handleKeyDown(e: KeyboardEvent): void {
    // Ignore typing when modal is open or user is typing in textarea/input (except our hidden capture)
    const activeEl = document.activeElement;
    if (document.querySelector("dialog[open]")) return;
    if (
      activeEl &&
      activeEl !== this.captureInput &&
      (activeEl.tagName === "TEXTAREA" ||
        activeEl.tagName === "INPUT" ||
        activeEl.tagName === "SELECT")
    ) {
      return;
    }

    // Windows AltGr sets BOTH ctrlKey and altKey (or AltGraph modifier)
    const isAltGr = e.getModifierState("AltGraph") || (e.ctrlKey && e.altKey);
    if (e.metaKey) return;
    if (e.ctrlKey && !isAltGr) return;
    if (e.altKey && !isAltGr) return;
    if (e.isComposing || e.key === "Dead") return;

    if (e.key === "Escape") {
      e.preventDefault();
      this.resetCurrentExercise();
      this.focusStage();
      return;
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      const outcome = this.engine.backspace();
      if (outcome.accepted) {
        this.applyCharDomDelta(outcome.previousIndex, outcome.nextIndex, "backspace");
        this.keyboardView.flashKey("Backspace", "ok");
        this.updateNextKeyCue();
        this.updateTelemetryDisplay();
      }
      return;
    }

    if (e.key === "Tab") {
      if (this.exercise.isCode) {
        if (this.engine.currentChar === " ") {
          e.preventDefault();
          // Advance up to 4 consecutive indentation spaces in one Tab press (Python/JS/SQL)
          let steps = 0;
          while (steps < 4 && this.engine.currentChar === " ") {
            this.processChar(" ", "Tab");
            steps += 1;
          }
        } else if (activeEl === this.captureInput || activeEl === this.stageEl) {
          e.preventDefault();
          this.lastTabPressedAt = performance.now();
        }
        return;
      }

      if (activeEl === this.captureInput || activeEl === this.stageEl) {
        // Monkeytype-style Tab + Enter quick refresh without moving hands
        e.preventDefault();
        this.lastTabPressedAt = performance.now();
        return;
      }
    }

    if (e.key === "Enter") {
      if (performance.now() - this.lastTabPressedAt < 1500) {
        e.preventDefault();
        this.lastTabPressedAt = 0;
        this.goToNextExercise();
        this.focusStage();
        return;
      }
      if (this.engine.currentChar === "\n") {
        e.preventDefault();
        this.processChar("\n", "Enter");
      } else if (activeEl === this.captureInput || activeEl === this.stageEl) {
        e.preventDefault();
      }
      return;
    }

    let charToType: string | null = null;
    if (this.prefs.virtualRemap) {
      charToType = resolveVirtualChar(this.prefs.layout, e.code, e.shiftKey, isAltGr);
    }

    if (charToType === null && e.key.length === 1) {
      charToType = e.key;
    }

    if (charToType === null) return;

    // Only allow Space to trigger a focused button if the user has not started typing
    if (
      charToType === " " &&
      !this.engine.isStarted &&
      activeEl &&
      activeEl.tagName === "BUTTON"
    ) {
      return;
    }

    e.preventDefault();
    this.processChar(charToType, e.code);
  }

  private processChar(char: string, physicalCode: string | null): void {
    const outcome = this.engine.inputChar(char);
    if (!outcome.accepted) return;

    if (outcome.startedNow) {
      this.startTimer();
    }

    this.applyCharDomDelta(
      outcome.previousIndex,
      outcome.nextIndex,
      outcome.isCorrect ? "correct" : "wrong"
    );

    const flashKeyId =
      physicalCode ??
      findKeyForChar(this.prefs.layout, char)?.keyId ??
      outcome.expectedKeyId;
    if (flashKeyId) {
      this.keyboardView.flashKey(flashKeyId, outcome.isCorrect ? "ok" : "wrong");
    }

    if (this.prefs.soundEnabled) {
      if (outcome.finishedNow) {
        keyAudio.playKey(this.prefs.soundProfile, "finish");
      } else if (!outcome.isCorrect) {
        keyAudio.playKey(this.prefs.soundProfile, "error");
      } else {
        keyAudio.playKey(this.prefs.soundProfile, char === " " ? "space" : "ok");
      }
    }

    if (!outcome.isCorrect && this.prefs.showHeatmap) {
      this.keyboardView.updateHeatmap(this.keyStats, this.engine.keyErrors);
    }

    this.updateNextKeyCue();
    this.updateTelemetryDisplay();

    if (outcome.finishedNow) {
      void this.completeSession();
    }
  }

  private applyCharDomDelta(
    prevIndex: number,
    nextIndex: number,
    kind: "correct" | "wrong" | "backspace"
  ): void {
    const prevSpan = this.charSpans[prevIndex];
    if (prevSpan) {
      const indentCls = prevSpan.dataset.indent === "1" ? " ch-indent" : "";
      if (kind === "backspace") {
        prevSpan.className = `ch${indentCls}`;
      } else if (kind === "correct") {
        prevSpan.className = `ch ch-correct${indentCls}`;
      } else {
        prevSpan.className = `ch ch-wrong${indentCls}`;
      }
    }

    const nextSpan = this.charSpans[nextIndex];
    if (nextSpan) {
      const indentCls = nextSpan.dataset.indent === "1" ? " ch-indent" : "";
      nextSpan.className = `ch ch-current${indentCls}`;
      const wrap = this.textEl.parentElement;
      if (wrap) {
        const spanTop = nextSpan.offsetTop;
        const targetScroll = Math.max(0, spanTop - 52);
        if (Math.abs(wrap.scrollTop - targetScroll) > 28) {
          wrap.scrollTop = targetScroll;
        }
      }
    }
  }

  private updateNextKeyCue(): void {
    const nextChar = this.engine.currentChar;
    if (!nextChar) {
      this.keyboardView.setTarget(null);
      this.fingerCueEl.textContent = "Tamamlandı";
      return;
    }

    const target = findKeyForChar(this.prefs.layout, nextChar) ?? null;
    this.keyboardView.setTarget(target);

    if (target) {
      const fingerLabel = FINGER_META[target.finger].name;
      const printable = nextChar === " " ? "Boşluk" : nextChar === "\n" ? "Enter" : nextChar;
      const modPrefix = target.needsAltGr ? "AltGr + " : target.needsShift ? "Shift + " : "";
      this.fingerCueEl.textContent = `Sıradaki: ${modPrefix}${printable} · ${fingerLabel}`;
    } else {
      this.fingerCueEl.textContent = `Sıradaki: ${nextChar}`;
    }
  }

  private updateTelemetryDisplay(): void {
    const m = this.engine.getMetrics();
    this.wpmEl.textContent = String(m.wpm);
    this.cpmEl.textContent = String(m.cpm);
    this.accEl.textContent = `%${m.accuracy}`;
    this.errEl.textContent = String(m.errors);
    this.timeEl.textContent = formatClock(
      m.remainingSec !== null ? m.remainingSec : m.elapsedSec
    );
    this.progressFillEl.style.width = `${m.progressPercent}%`;
  }

  private getActivePacerWpm(): number {
    switch (this.prefs.pacerMode) {
      case "pb": {
        const best = getBestWpmForLayout(this.sessions, this.prefs.layout);
        return best > 0 ? best : 45;
      }
      case "zabit":
        return 35;
      case "60":
        return 60;
      case "85":
        return 85;
      default:
        return 0;
    }
  }

  private updatePacerMarker(): void {
    const pacerWpm = this.getActivePacerWpm();
    if (this.pacerCharIdx !== null) {
      this.charSpans[this.pacerCharIdx]?.classList.remove("ch-pacer");
      this.pacerCharIdx = null;
    }

    if (pacerWpm <= 0) {
      this.pacerCueEl.hidden = true;
      return;
    }

    this.pacerCueEl.hidden = false;
    const m = this.engine.getMetrics();
    if (!this.engine.isStarted) {
      this.pacerCueEl.textContent = `Tempo: ${pacerWpm} WPM`;
      return;
    }

    const idx = getPacerCharIndex(pacerWpm, m.elapsedSec, this.charSpans.length);
    this.charSpans[idx]?.classList.add("ch-pacer");
    this.pacerCharIdx = idx;

    const deltaWpm = m.wpm - pacerWpm;
    const deltaLabel =
      deltaWpm >= 0 ? `+${deltaWpm} önde` : `${deltaWpm} geride`;
    this.pacerCueEl.textContent = `Tempo ${pacerWpm} WPM (${deltaLabel})`;
  }

  private startTimer(): void {
    this.stopTimer();
    this.tickTimerId = window.setInterval(() => {
      this.engine.sampleTimeline();
      const m = this.engine.getMetrics();
      this.updateTelemetryDisplay();
      this.updatePacerMarker();
      if (
        this.exercise.durationLimitSec !== null &&
        m.elapsedSec >= this.exercise.durationLimitSec
      ) {
        this.engine.finishByTimer();
        if (this.prefs.soundEnabled) {
          keyAudio.playKey(this.prefs.soundProfile, "finish");
        }
        void this.completeSession();
      }
    }, 250);
  }

  private stopTimer(): void {
    if (this.tickTimerId !== null) {
      window.clearInterval(this.tickTimerId);
      this.tickTimerId = null;
    }
  }

  private async completeSession(): Promise<void> {
    if (this.sessionSaved) return;
    this.sessionSaved = true;
    this.stopTimer();

    const m = this.engine.getMetrics();
    const isZabit = this.prefs.mode === "zabit";
    const requiredWords = this.prefs.examDurationSec === 180 ? 90 : 30;
    const examPassed = isZabit ? m.correctWords >= requiredWords : undefined;

    const record: SessionRecord = {
      id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      dayKey: formatDayKey(),
      mode: this.prefs.mode,
      subId: this.exercise.subId,
      title: this.exercise.title,
      layout: this.prefs.layout,
      durationSec: this.exercise.durationLimitSec ?? Math.max(1, Math.round(m.elapsedSec)),
      elapsedSec: Math.max(1, Math.round(m.elapsedSec)),
      wpm: m.wpm,
      rawWpm: m.rawWpm,
      cpm: m.cpm,
      accuracy: m.accuracy,
      errors: m.errors,
      correctChars: m.correctChars,
      totalChars: m.totalTyped,
      correctWords: m.correctWords,
      consistency: m.consistency,
      examPassed,
      keyErrors: { ...this.engine.keyErrors },
    };

    const result = await recordCompletedSession(
      record,
      this.engine.keyHits,
      this.engine.keyErrors
    );
    this.sessions = result.sessions;
    this.keyStats = result.keyStats;

    if (this.prefs.mode === "lessons" && m.accuracy >= 85) {
      if (!this.prefs.completedLessons.includes(this.exercise.subId)) {
        this.updatePrefs({
          completedLessons: [...this.prefs.completedLessons, this.exercise.subId],
        });
      }
    }

    this.renderResultBanner(record, requiredWords);
    this.syncHeatmapAndAnalytics();
    this.renderSubbar();
    this.announce(
      `Çalışma tamamlandı. ${record.wpm} WPM, ${record.cpm} CPM, yüzde ${record.accuracy} doğruluk.`
    );
  }

  private renderResultBanner(record: SessionRecord, requiredWords: number): void {
    const examBadge =
      record.examPassed === undefined
        ? ""
        : record.examPassed
          ? `<span class="badge-pass">Baraj Geçildi (${record.correctWords}/${requiredWords} net kelime)</span>`
          : `<span class="badge-fail">Baraj Altı (${record.correctWords}/${requiredWords} net kelime)</span>`;

    const timelineSvg = buildSessionTimelineSvg(this.engine.timeline);
    const consistencyVal = record.consistency ?? 100;

    this.resultBoxEl.hidden = false;
    this.resultBoxEl.innerHTML = `
      <div class="result-banner" role="region" aria-label="Oturum sonucu">
        <div class="result-header">
          <h3 class="result-title">Oturum Kaydedildi · ${escapeHtml(record.title)}</h3>
          ${examBadge}
        </div>
        <div class="result-grid">
          <div class="result-stat"><strong class="tabular-nums">${record.wpm}</strong><span>Net WPM (Brüt ${record.rawWpm})</span></div>
          <div class="result-stat"><strong class="tabular-nums">${record.cpm}</strong><span>CPM (karakter/dk)</span></div>
          <div class="result-stat"><strong class="tabular-nums">%${record.accuracy}</strong><span>Doğruluk (${record.errors} hata)</span></div>
          <div class="result-stat"><strong class="tabular-nums">%${consistencyVal}</strong><span>Tutarlılık</span></div>
          <div class="result-stat"><strong class="tabular-nums">${record.correctWords}</strong><span>Doğru kelime (${record.elapsedSec} sn)</span></div>
        </div>
        ${timelineSvg}
        <div class="subbar-group">
          <button type="button" class="btn btn-subtle" data-result-retry>Aynı Metni Tekrarla</button>
          <button type="button" class="btn btn-ink" data-result-next>Sonraki Çalışmaya Geç</button>
        </div>
      </div>
    `;

    this.resultBoxEl.querySelector("[data-result-retry]")?.addEventListener("click", () => {
      this.resetCurrentExercise();
      this.focusStage();
    });
    this.resultBoxEl.querySelector("[data-result-next]")?.addEventListener("click", () => {
      this.goToNextExercise();
      this.focusStage();
    });
  }

  private syncHeatmapAndAnalytics(): void {
    this.keyboardView.updateHeatmap(this.keyStats, this.engine.keyErrors);

    renderDailyProgressChart(
      this.chartContainerEl,
      this.chartSubtitleEl,
      this.sessions,
      this.prefs.layout
    );

    const topMissed = getTopMissedKeys(this.keyStats, this.prefs.layout, 6);
    if (topMissed.length === 0) {
      this.missedContainerEl.innerHTML = `<div class="empty-state" style="padding:1rem">Henüz hatalı tuş kaydı oluşmadı.</div>`;
    } else {
      this.missedContainerEl.innerHTML = `<div class="missed-list">${topMissed
        .map(
          (k) => `
          <div class="missed-item">
            <div class="missed-top">
              <span class="kbd-cap">${escapeHtml(k.label)}</span>
              <span class="tabular-nums">${k.errors} hata</span>
            </div>
            <div class="missed-bar" aria-hidden="true"><span style="width:${k.errorRate}%"></span></div>
            <span style="font-size:0.7rem;color:var(--ink-muted)" class="tabular-nums">%${k.errorRate} hata oranı</span>
          </div>`
        )
        .join("")}</div>`;
    }

    const recent = this.sessions.slice(0, 5);
    if (recent.length === 0) {
      this.historyContainerEl.innerHTML = `<div class="empty-state" style="padding:1rem">Tamamlanan çalışmalar burada listelenir.</div>`;
    } else {
      this.historyContainerEl.innerHTML = `<ul class="history-list">${recent
        .map(
          (s) => `
          <li class="history-item">
            <div class="history-main">
              <div class="history-title">${escapeHtml(s.title)}</div>
              <div class="history-meta">${LAYOUTS[s.layout].shortName} · ${MODE_META[s.mode].label} · ${s.dayKey}</div>
            </div>
            <div class="history-score tabular-nums">
              <div>${s.wpm} WPM</div>
              <div class="history-meta">%${s.accuracy} · ${s.cpm} CPM</div>
            </div>
          </li>`
        )
        .join("")}</ul>`;
    }
  }

  private async exportBackupJson(): Promise<void> {
    const payload = await buildBackupPayload(this.prefs, this.themePreset);
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bozkiredu-klavye-yedek-${formatDayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    this.announce("JSON yedek dosyası indirildi.");
  }

  private async importBackupJson(file: File): Promise<void> {
    const text = await file.text();
    const raw = JSON.parse(text) as unknown;
    const payload = validateBackupPayload(raw);
    await restoreBackupPayload(payload);

    this.prefs = payload.prefs;
    this.themePreset = payload.themePreset;
    this.sessions = payload.sessions;
    this.keyStats = payload.keyStats;

    this.applyRuntimeFlags();
    applyThemePreset(this.themePreset, true);
    this.keyboardView.renderLayout(this.prefs.layout);
    this.keyboardView.setFingerZones(this.prefs.showFingerZones);
    this.keyboardView.setHeatmapVisible(this.prefs.showHeatmap);
    this.loadActiveExercise();
    this.syncHeatmapAndAnalytics();
  }
}
