import type { DailyPoint, LayoutId, SessionRecord, TimelineSample } from "../types/klavye";
import { aggregateDailyProgress } from "../lib/storage";

interface ChartPoint {
  label: string;
  wpm: number;
  accuracy: number;
  meta: string;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildPoints(sessions: SessionRecord[], layout: LayoutId): {
  modeLabel: string;
  points: ChartPoint[];
} {
  const daily: DailyPoint[] = aggregateDailyProgress(sessions, layout);
  if (daily.length >= 2) {
    return {
      modeLabel: `Son ${daily.length} aktif gün (ortalama WPM ve doğruluk)`,
      points: daily.map((d) => ({
        label: d.label,
        wpm: d.avgWpm,
        accuracy: d.avgAccuracy,
        meta: `${d.label}: ${d.avgWpm} WPM (en iyi ${d.bestWpm}), %${d.avgAccuracy} doğruluk, ${d.sessions} oturum`,
      })),
    };
  }

  const layoutSessions = sessions
    .filter((s) => s.layout === layout)
    .slice(0, 12)
    .reverse();

  return {
    modeLabel:
      layoutSessions.length > 0
        ? `Son ${layoutSessions.length} oturum (oturum bazlı gelişim)`
        : "Henüz kayıt yok",
    points: layoutSessions.map((s, i) => ({
      label: `#${i + 1}`,
      wpm: s.wpm,
      accuracy: s.accuracy,
      meta: `Oturum #${i + 1} (${s.title}): ${s.wpm} WPM, ${s.cpm} CPM, %${s.accuracy} doğruluk`,
    })),
  };
}

export function renderDailyProgressChart(
  container: HTMLElement,
  subtitleEl: HTMLElement,
  sessions: SessionRecord[],
  layout: LayoutId
): void {
  const { modeLabel, points } = buildPoints(sessions, layout);
  subtitleEl.textContent = modeLabel;

  if (points.length === 0) {
    container.innerHTML = `<div class="empty-state">
      İlk çalışmanı tamamladığında günlük WPM ve doğruluk grafiğin burada otomatik çizilir.
    </div>`;
    return;
  }

  const width = 660;
  const height = 224;
  const padLeft = 42;
  const padRight = 38;
  const padTop = 18;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxWpmRaw = Math.max(40, ...points.map((p) => p.wpm));
  const maxWpm = Math.ceil(maxWpmRaw / 20) * 20;

  const xFor = (idx: number): number => {
    if (points.length === 1) return padLeft + plotW / 2;
    return padLeft + (idx / (points.length - 1)) * plotW;
  };
  const yForWpm = (wpm: number): number =>
    padTop + plotH - (Math.min(maxWpm, Math.max(0, wpm)) / maxWpm) * plotH;
  const yForAcc = (acc: number): number =>
    padTop + plotH - (Math.min(100, Math.max(0, acc)) / 100) * plotH;

  const gridSteps = 4;
  let gridMarkup = "";
  for (let i = 0; i <= gridSteps; i += 1) {
    const ratio = i / gridSteps;
    const y = (padTop + plotH - ratio * plotH).toFixed(1);
    const wpmTick = Math.round(ratio * maxWpm);
    const accTick = Math.round(ratio * 100);
    gridMarkup += `<line class="chart-grid-line" x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" />`;
    gridMarkup += `<text class="chart-axis-text" x="${padLeft - 8}" y="${Number(y) + 3.5}" text-anchor="end">${wpmTick}</text>`;
    gridMarkup += `<text class="chart-axis-text" x="${width - padRight + 6}" y="${Number(y) + 3.5}" text-anchor="start">%${accTick}</text>`;
  }

  const wpmCoords = points.map((p, i) => ({ x: xFor(i), y: yForWpm(p.wpm), p }));
  const accCoords = points.map((p, i) => ({ x: xFor(i), y: yForAcc(p.accuracy), p }));

  const wpmPath = wpmCoords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");
  const accPath = accCoords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const baselineY = (padTop + plotH).toFixed(1);
  const areaPath =
    points.length > 1
      ? `${wpmPath} L ${wpmCoords[wpmCoords.length - 1]!.x.toFixed(1)} ${baselineY} L ${wpmCoords[0]!.x.toFixed(1)} ${baselineY} Z`
      : "";

  const stepLabel = points.length > 8 ? 2 : 1;
  let labelsMarkup = "";
  let pointsMarkup = "";

  wpmCoords.forEach((c, i) => {
    if (i % stepLabel === 0 || i === points.length - 1) {
      labelsMarkup += `<text class="chart-axis-text" x="${c.x.toFixed(1)}" y="${height - 10}" text-anchor="middle">${escapeXml(c.p.label)}</text>`;
    }
    pointsMarkup += `<circle class="chart-point" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.2" tabindex="0" aria-label="${escapeXml(c.p.meta)}"><title>${escapeXml(c.p.meta)}</title></circle>`;
  });

  container.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Günlük WPM ve doğruluk gelişim grafiği">
    ${gridMarkup}
    ${areaPath ? `<path class="chart-wpm-area" d="${areaPath}" />` : ""}
    ${points.length > 1 ? `<path class="chart-acc-line" d="${accPath}" />` : ""}
    ${points.length > 1 ? `<path class="chart-wpm-line" d="${wpmPath}" />` : ""}
    ${labelsMarkup}
    ${pointsMarkup}
  </svg>`;
}

/**
 * Pure SVG per-second WPM & error timeline displayed inside the session result banner.
 */
export function buildSessionTimelineSvg(samples: readonly TimelineSample[]): string {
  if (samples.length < 2) return "";

  const width = 620;
  const height = 128;
  const padLeft = 36;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 24;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxWpmRaw = Math.max(40, ...samples.map((s) => Math.max(s.wpm, s.rawWpm)));
  const maxWpm = Math.ceil(maxWpmRaw / 20) * 20;

  const xFor = (idx: number): number =>
    padLeft + (idx / (samples.length - 1)) * plotW;
  const yFor = (val: number): number =>
    padTop + plotH - (Math.min(maxWpm, Math.max(0, val)) / maxWpm) * plotH;

  let grid = "";
  for (let i = 0; i <= 2; i += 1) {
    const ratio = i / 2;
    const y = (padTop + plotH - ratio * plotH).toFixed(1);
    const tick = Math.round(ratio * maxWpm);
    grid += `<line class="chart-grid-line" x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" />`;
    grid += `<text class="chart-axis-text" x="${padLeft - 6}" y="${Number(y) + 3}" text-anchor="end">${tick}</text>`;
  }

  const netCoords = samples.map((s, i) => ({ x: xFor(i), y: yFor(s.wpm), s }));
  const rawCoords = samples.map((s, i) => ({ x: xFor(i), y: yFor(s.rawWpm), s }));

  const netPath = netCoords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");
  const rawPath = rawCoords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const baselineY = (padTop + plotH).toFixed(1);
  const areaPath = `${netPath} L ${netCoords[netCoords.length - 1]!.x.toFixed(1)} ${baselineY} L ${netCoords[0]!.x.toFixed(1)} ${baselineY} Z`;

  const step = Math.max(1, Math.ceil(samples.length / 8));
  let labels = "";
  let markers = "";

  netCoords.forEach((c, i) => {
    if (i % step === 0 || i === samples.length - 1) {
      labels += `<text class="chart-axis-text" x="${c.x.toFixed(1)}" y="${height - 6}" text-anchor="middle">${c.s.sec}sn</text>`;
    }
    if (c.s.errors > 0) {
      markers += `<circle class="chart-err-dot" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4"><title>${c.s.sec}. sn: ${c.s.wpm} WPM, ${c.s.errors} hata</title></circle>`;
    }
  });

  return `
    <div class="session-chart-box">
      <div class="session-chart-head">
        <span>Saniye Bazlı Hız Akışı (WPM)</span>
        <span>Düz: Net WPM · Soluk: Brüt WPM · Kırmızı nokta: Hata</span>
      </div>
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Oturum boyunca saniye bazlı hız ve hata grafiği">
        ${grid}
        <path class="chart-wpm-area" d="${areaPath}" />
        <path class="chart-raw-line" d="${rawPath}" />
        <path class="chart-wpm-line" d="${netPath}" />
        ${labels}
        ${markers}
      </svg>
    </div>
  `;
}
