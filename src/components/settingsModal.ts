import { ICON_CLOSE } from "./icons";
import { THEME_PRESETS } from "../lib/theme";
import { getLocalStorageUsageKB } from "../lib/storage";
import type { SoundProfile, ThemePresetId, UserPrefs } from "../types/klavye";

export interface SettingsModalCallbacks {
  getTheme: () => ThemePresetId;
  getPrefs: () => UserPrefs;
  getSessionCount: () => number;
  onSelectTheme: (preset: ThemePresetId) => void;
  onUpdatePrefs: (patch: Partial<UserPrefs>) => void;
  onExportJson: () => Promise<void>;
  onImportJson: (file: File) => Promise<void>;
  onResetHeatmap: () => Promise<void>;
  onResetAllHistory: () => Promise<void>;
}

export class SettingsModal {
  private dialog: HTMLDialogElement;
  private bodyEl: HTMLElement;
  private statusEl: HTMLElement;
  private fileInput: HTMLInputElement;
  private callbacks: SettingsModalCallbacks;
  private triggerEl: HTMLElement | null = null;
  private confirmAction: "none" | "heatmap" | "history" = "none";

  constructor(callbacks: SettingsModalCallbacks) {
    this.callbacks = callbacks;

    this.dialog = document.createElement("dialog");
    this.dialog.className = "klavye-dialog";
    this.dialog.id = "settings-dialog";
    this.dialog.setAttribute("aria-labelledby", "settings-dialog-title");

    this.dialog.innerHTML = `
      <div class="dialog-header">
        <div>
          <h2 id="settings-dialog-title" class="card-title">Ayarlar, 10 Tema ve JSON Yedek</h2>
          <p class="card-subtitle">Tüm veriler yalnızca bu tarayıcıdaki IndexedDB ve localStorage içinde saklanır.</p>
        </div>
        <button type="button" class="btn btn-subtle btn-icon" data-dialog-close aria-label="Ayarları kapat">
          ${ICON_CLOSE}
        </button>
      </div>
      <div class="dialog-body">
        <div id="settings-status" class="status-note" role="status" aria-live="polite" hidden></div>
        <div id="settings-content"></div>
      </div>
    `;

    this.bodyEl = this.dialog.querySelector("#settings-content")!;
    this.statusEl = this.dialog.querySelector("#settings-status")!;

    this.fileInput = document.createElement("input");
    this.fileInput.type = "file";
    this.fileInput.accept = "application/json,.json";
    this.fileInput.className = "sr-only";
    this.fileInput.addEventListener("change", async () => {
      const file = this.fileInput.files?.[0];
      this.fileInput.value = "";
      if (!file) return;
      try {
        await this.callbacks.onImportJson(file);
        this.showStatus("JSON yedeği doğrulandı ve geri yüklendi.");
        this.render();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Yedek dosyası okunamadı.";
        this.showStatus(`Hata: ${msg}`);
      }
    });
    this.dialog.appendChild(this.fileInput);

    this.dialog.querySelector("[data-dialog-close]")?.addEventListener("click", () => {
      this.close();
    });

    this.dialog.addEventListener("click", (e) => {
      if (e.target === this.dialog) {
        this.close();
      }
    });

    this.dialog.addEventListener("close", () => {
      this.confirmAction = "none";
      this.triggerEl?.focus();
    });

    document.body.appendChild(this.dialog);
  }

  open(trigger?: HTMLElement | null): void {
    this.triggerEl = trigger ?? (document.activeElement as HTMLElement | null);
    this.confirmAction = "none";
    this.statusEl.hidden = true;
    this.render();
    if (!this.dialog.open) {
      this.dialog.showModal();
    }
  }

  close(): void {
    if (this.dialog.open) {
      this.dialog.close();
    }
  }

  private showStatus(text: string): void {
    this.statusEl.textContent = text;
    this.statusEl.hidden = false;
  }

  private render(): void {
    const activeTheme = this.callbacks.getTheme();
    const prefs = this.callbacks.getPrefs();
    const sessionCount = this.callbacks.getSessionCount();
    const lsKb = getLocalStorageUsageKB();

    const themesHtml = THEME_PRESETS.map((t) => {
      const active = t.id === activeTheme;
      return `
        <button type="button" class="theme-btn" data-theme-id="${t.id}" aria-pressed="${active}">
          <span class="theme-swatches" aria-hidden="true">
            <span class="theme-swatch" style="background:${t.swatches[0]}"></span>
            <span class="theme-swatch" style="background:${t.swatches[1]}"></span>
            <span class="theme-swatch" style="background:${t.swatches[2]}"></span>
          </span>
          <strong style="font-size:0.82rem">${t.name}</strong>
          <span style="font-size:0.71rem;color:var(--ink-muted)">${t.description}</span>
        </button>
      `;
    }).join("");

    const soundProfiles: { id: SoundProfile; label: string }[] = [
      { id: "mechanical", label: "Mekanik" },
      { id: "soft", label: "Yumuşak" },
      { id: "typewriter", label: "Daktilo" },
    ];

    this.bodyEl.innerHTML = `
      <section>
        <h3 class="dialog-section-title">Okuma ve Çalışma Temaları (10 BozkırEdu Teması)</h3>
        <div class="theme-grid">${themesHtml}</div>
      </section>

      <section>
        <h3 class="dialog-section-title">Klavye, Ses ve Performans</h3>
        <div class="pref-list">
          <div class="pref-row">
            <div>
              <div class="pref-label">Web Audio tuş sesi</div>
              <div class="pref-desc">Harici ses dosyası olmadan tarayıcıda anlık tuş sesi üretir.</div>
            </div>
            <div class="subbar-group">
              <button type="button" class="btn ${prefs.soundEnabled ? "btn-ink" : "btn-subtle"}" data-toggle="soundEnabled" aria-pressed="${prefs.soundEnabled}">
                ${prefs.soundEnabled ? "Açık" : "Kapalı"}
              </button>
              ${soundProfiles
                .map(
                  (p) =>
                    `<button type="button" class="btn ${prefs.soundProfile === p.id ? "btn-outline" : "btn-subtle"}" data-sound-profile="${p.id}" aria-pressed="${prefs.soundProfile === p.id}">${p.label}</button>`
                )
                .join("")}
            </div>
          </div>

          <div class="pref-row">
            <div>
              <div class="pref-label">Sanal F/Q fiziksel tuş eşleme</div>
              <div class="pref-desc">İşletim sisteminde düzen değiştirmeden fiziksel tuşları seçili F veya Q düzenine çevirir.</div>
            </div>
            <button type="button" class="btn ${prefs.virtualRemap ? "btn-ink" : "btn-subtle"}" data-toggle="virtualRemap" aria-pressed="${prefs.virtualRemap}">
              ${prefs.virtualRemap ? "Aktif" : "Kapalı"}
            </button>
          </div>

          <div class="pref-row">
            <div>
              <div class="pref-label">Animasyonlar ve arka plan efektleri</div>
              <div class="pref-desc">Düşük RAM'li okul bilgisayarları için geçiş ve bulanıklık efektlerini kapatabilirsin.</div>
            </div>
            <div class="subbar-group">
              <button type="button" class="btn ${prefs.animationsEnabled ? "btn-ink" : "btn-subtle"}" data-toggle="animationsEnabled" aria-pressed="${prefs.animationsEnabled}">
                Animasyon: ${prefs.animationsEnabled ? "Açık" : "Kapalı"}
              </button>
              <button type="button" class="btn ${prefs.visualEffectsEnabled ? "btn-ink" : "btn-subtle"}" data-toggle="visualEffectsEnabled" aria-pressed="${prefs.visualEffectsEnabled}">
                Efekt: ${prefs.visualEffectsEnabled ? "Açık" : "Kapalı"}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h3 class="dialog-section-title">Yerel Depolama ve Tek Dosya (.json) Yedekleme</h3>
        <div class="pref-list">
          <div class="pref-row">
            <div>
              <div class="pref-label tabular-nums">IndexedDB: ${sessionCount} kayıtlı oturum · localStorage: ${lsKb} kB</div>
              <div class="pref-desc">Tüm geçmişini, ısı haritanı ve tercihlerini tek .json dosyasıyla başka cihaza taşı.</div>
            </div>
            <div class="subbar-group">
              <button type="button" class="btn btn-ink" data-action="export-json">JSON Yedek İndir</button>
              <button type="button" class="btn btn-outline" data-action="import-json">JSON Yedek Yükle</button>
            </div>
          </div>

          <div class="pref-row">
            <div>
              <div class="pref-label">Veri temizleme</div>
              <div class="pref-desc">Yanlışlıkla silmeyi önlemek için iki aşamalı onay uygulanır.</div>
            </div>
            <div class="subbar-group">
              <button type="button" class="btn ${this.confirmAction === "heatmap" ? "btn-ink" : "btn-subtle"}" data-action="reset-heatmap">
                ${this.confirmAction === "heatmap" ? "Onayla: Isı Haritasını Sıfırla" : "Isı Haritasını Sıfırla"}
              </button>
              <button type="button" class="btn ${this.confirmAction === "history" ? "btn-ink" : "btn-subtle"}" data-action="reset-history">
                ${this.confirmAction === "history" ? "Onayla: Tüm Geçmişi Sil" : "Tüm Geçmişi Sil"}
              </button>
            </div>
          </div>
        </div>
      </section>
    `;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.bodyEl.querySelectorAll<HTMLButtonElement>("[data-theme-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.themeId as ThemePresetId;
        this.callbacks.onSelectTheme(id);
        this.render();
      });
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>("[data-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.toggle as
          | "soundEnabled"
          | "virtualRemap"
          | "animationsEnabled"
          | "visualEffectsEnabled";
        const current = this.callbacks.getPrefs()[key];
        this.callbacks.onUpdatePrefs({ [key]: !current });
        this.render();
      });
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>("[data-sound-profile]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const profile = btn.dataset.soundProfile as SoundProfile;
        this.callbacks.onUpdatePrefs({ soundProfile: profile, soundEnabled: true });
        this.render();
      });
    });

    this.bodyEl.querySelector("[data-action='export-json']")?.addEventListener("click", async () => {
      await this.callbacks.onExportJson();
      this.showStatus("Yedek dosyası (.json) indirildi.");
    });

    this.bodyEl.querySelector("[data-action='import-json']")?.addEventListener("click", () => {
      this.fileInput.click();
    });

    this.bodyEl.querySelector("[data-action='reset-heatmap']")?.addEventListener("click", async () => {
      if (this.confirmAction !== "heatmap") {
        this.confirmAction = "heatmap";
        this.render();
        return;
      }
      await this.callbacks.onResetHeatmap();
      this.confirmAction = "none";
      this.showStatus("Tuş hata ısı haritası sıfırlandı.");
      this.render();
    });

    this.bodyEl.querySelector("[data-action='reset-history']")?.addEventListener("click", async () => {
      if (this.confirmAction !== "history") {
        this.confirmAction = "history";
        this.render();
        return;
      }
      await this.callbacks.onResetAllHistory();
      this.confirmAction = "none";
      this.showStatus("Tüm kayıtlı oturumlar ve tuş istatistikleri temizlendi.");
      this.render();
    });
  }
}
