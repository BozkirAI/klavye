import type { ResolvedTheme, ThemePresetId } from "../types/klavye";

export interface ThemeMeta {
  id: ThemePresetId;
  name: string;
  description: string;
  mode: ResolvedTheme;
  themeColor: string;
  swatches: [string, string, string];
}

export const THEME_PRESETS: ThemeMeta[] = [
  {
    id: "bw-light",
    name: "Beyaz / Siyah",
    description: "Saf monokrom aydınlık, yüksek keskinlikli çalışma yüzeyi",
    mode: "light",
    themeColor: "#ffffff",
    swatches: ["#ffffff", "#f5f5f5", "#000000"],
  },
  {
    id: "bw-dark",
    name: "Siyah / Beyaz",
    description: "Saf OLED siyah zemin, gece çalışması için tam kontrast",
    mode: "dark",
    themeColor: "#000000",
    swatches: ["#000000", "#141414", "#ffffff"],
  },
  {
    id: "paper",
    name: "Sıcak Kâğıt",
    description: "Göz yormayan krem kâğıt ve koyu mürekkep tonu",
    mode: "light",
    themeColor: "#f7f4ec",
    swatches: ["#f7f4ec", "#ede8dc", "#171411"],
  },
  {
    id: "midnight",
    name: "Gece Mürekkebi",
    description: "Derin grafit-lacivert zemin ve soğuk beyaz vurgu",
    mode: "dark",
    themeColor: "#0b0f17",
    swatches: ["#0b0f17", "#141b29", "#e8eef7"],
  },
  {
    id: "terminal",
    name: "Bilişim Atölyesi",
    description: "Kodlama laboratuvarı hissi, antrasit zemin ve yeşil vurgu",
    mode: "dark",
    themeColor: "#070c09",
    swatches: ["#070c09", "#101a14", "#6ee7a8"],
  },
  {
    id: "nordic",
    name: "Kuzey Mavisi",
    description: "Arktik arduvaz zemin ve buz mavisi okuma kontrastı",
    mode: "dark",
    themeColor: "#111821",
    swatches: ["#111821", "#18222e", "#8ecae6"],
  },
  {
    id: "forest",
    name: "Çam Atölyesi",
    description: "Derin çam yeşili zemin ve adaçayı vurgulu sakin görünüm",
    mode: "dark",
    themeColor: "#111a14",
    swatches: ["#111a14", "#18241c", "#a8d5b0"],
  },
  {
    id: "latte",
    name: "Sütlü Kahve",
    description: "Sıcak yulaf yüzeyi ve koyu kahve mürekkep dengesi",
    mode: "light",
    themeColor: "#f5eee6",
    swatches: ["#f5eee6", "#ebe1d5", "#362519"],
  },
  {
    id: "slate",
    name: "Grafit Stüdyo",
    description: "Soğuk teknik çizim kâğıdı ve koyu grafit kontrastı",
    mode: "light",
    themeColor: "#f2f5f8",
    swatches: ["#f2f5f8", "#e6ecf2", "#1c2b3c"],
  },
  {
    id: "amber",
    name: "Gece Kehribarı",
    description: "Mavi ışığı azaltan koyu abanoz ve sıcak kehribar tonu",
    mode: "dark",
    themeColor: "#14100c",
    swatches: ["#14100c", "#1e1812", "#f0b865"],
  },
];

const PRESET_STORAGE_KEY = "bozkiredu-theme-preset";
const SCHEME_KEY = "color-scheme";

export function getThemeMeta(id: ThemePresetId): ThemeMeta {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0]!;
}

export function isValidThemePreset(value: unknown): value is ThemePresetId {
  return typeof value === "string" && THEME_PRESETS.some((t) => t.id === value);
}

export function getInitialThemePreset(): ThemePresetId {
  try {
    const saved = localStorage.getItem(PRESET_STORAGE_KEY);
    if (isValidThemePreset(saved)) return saved;
    const legacy = localStorage.getItem(SCHEME_KEY);
    if (legacy === "dark") return "bw-dark";
    if (legacy === "light") return "bw-light";
  } catch {
    // ignore storage errors
  }
  const osDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return osDark ? "bw-dark" : "bw-light";
}

function syncThemeColorMeta(color: string): void {
  const existing = document.getElementById("theme-color-override") as HTMLMetaElement | null;
  if (existing) {
    existing.content = color;
    return;
  }
  const meta = document.createElement("meta");
  meta.name = "theme-color";
  meta.id = "theme-color-override";
  meta.content = color;
  document.head.appendChild(meta);
}

export function applyThemePreset(
  presetId: ThemePresetId,
  suppressTransitions: boolean
): ThemeMeta {
  const meta = getThemeMeta(presetId);
  const root = document.documentElement;
  const schemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');

  if (suppressTransitions) {
    root.setAttribute("data-theme-switching", "");
  }

  root.dataset.theme = meta.mode;
  root.dataset.preset = meta.id;
  if (schemeMeta) {
    schemeMeta.setAttribute("content", meta.mode);
  }
  syncThemeColorMeta(meta.themeColor);

  try {
    localStorage.setItem(PRESET_STORAGE_KEY, meta.id);
    localStorage.setItem(SCHEME_KEY, meta.mode);
  } catch {
    // ignore storage errors
  }

  if (suppressTransitions) {
    void window.getComputedStyle(root).backgroundColor;
    requestAnimationFrame(() => {
      root.removeAttribute("data-theme-switching");
    });
  }

  return meta;
}

export function toggleLightDarkPreset(current: ThemePresetId): ThemePresetId {
  const meta = getThemeMeta(current);
  return meta.mode === "dark" ? "bw-light" : "bw-dark";
}
