import { FINGER_META, LAYOUTS } from "../data/layouts";
import type { CharKeyTarget, KeyErrorStat, LayoutId } from "../types/klavye";

const SVG_NS = "http://www.w3.org/2000/svg";
const UNIT_W = 58;
const KEY_H = 52;
const GAP = 6;
const PAD = 8;

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

export class SvgKeyboardView {
  private container: HTMLElement;
  private svg: SVGSVGElement | null = null;
  private keyNodes = new Map<string, SVGGElement>();
  private badgeTextNodes = new Map<string, SVGTextElement>();
  private activeTargetKeys: string[] = [];
  private flashTimers = new Map<string, number>();
  private layoutId: LayoutId;
  private showFingerZones: boolean;
  private showHeatmap: boolean;

  constructor(
    container: HTMLElement,
    layoutId: LayoutId,
    showFingerZones: boolean,
    showHeatmap: boolean
  ) {
    this.container = container;
    this.layoutId = layoutId;
    this.showFingerZones = showFingerZones;
    this.showHeatmap = showHeatmap;
    this.renderLayout(layoutId);
  }

  renderLayout(layoutId: LayoutId): void {
    this.layoutId = layoutId;
    this.keyNodes.clear();
    this.badgeTextNodes.clear();
    this.activeTargetKeys = [];
    for (const timer of this.flashTimers.values()) {
      window.clearTimeout(timer);
    }
    this.flashTimers.clear();

    const layout = LAYOUTS[layoutId];
    const totalUnits = 15;
    const totalWidth = PAD * 2 + totalUnits * UNIT_W + (totalUnits - 1) * GAP;
    const totalHeight = PAD * 2 + layout.rows.length * KEY_H + (layout.rows.length - 1) * GAP;

    const svg = svgEl("svg", {
      class: `kb-svg${this.showFingerZones ? " kb-show-fingers" : ""}${this.showHeatmap ? " kb-show-heatmap" : ""}`,
      viewBox: `0 0 ${totalWidth} ${totalHeight}`,
      role: "img",
      "aria-label": `${layout.name} canlı ekran klavyesi`,
    });

    layout.rows.forEach((row, rowIdx) => {
      const y = PAD + rowIdx * (KEY_H + GAP);
      const rowTotalUnits = row.reduce((acc, k) => acc + k.width, 0);
      const availableWidth = totalWidth - PAD * 2 - (row.length - 1) * GAP;
      const unitScale = availableWidth / rowTotalUnits;
      let x = PAD;

      for (const key of row) {
        const w = key.width * unitScale;
        const g = svgEl("g", {
          class: `kb-key${key.modifier ? " kb-key-mod" : ""}`,
          "data-key-id": key.id,
          "data-finger": key.finger,
          "data-heat": "0",
        });

        const rect = svgEl("rect", {
          class: "kb-key-rect",
          x: x.toFixed(1),
          y: y.toFixed(1),
          width: w.toFixed(1),
          height: KEY_H,
          rx: 7,
          ry: 7,
        });
        g.appendChild(rect);

        const mainText = svgEl("text", {
          class: "kb-key-main",
          x: key.modifier ? (x + w / 2).toFixed(1) : (x + 11).toFixed(1),
          y: (y + (key.modifier ? 30 : 32)).toFixed(1),
          "text-anchor": key.modifier ? "middle" : "start",
        });
        mainText.textContent = key.label;
        g.appendChild(mainText);

        if (key.shift && key.shift !== key.label && key.shift.toLocaleUpperCase("tr-TR") !== key.label) {
          const sub = svgEl("text", {
            class: "kb-key-sub",
            x: (x + w - 9).toFixed(1),
            y: (y + 15).toFixed(1),
            "text-anchor": "end",
          });
          sub.textContent = key.shift;
          g.appendChild(sub);
        }

        if (key.altGr) {
          const alt = svgEl("text", {
            class: "kb-key-alt",
            x: (x + w - 9).toFixed(1),
            y: (y + KEY_H - 8).toFixed(1),
            "text-anchor": "end",
          });
          alt.textContent = key.altGr;
          g.appendChild(alt);
        }

        if (key.homing) {
          const bump = svgEl("rect", {
            class: "kb-homing",
            x: (x + w / 2 - 7).toFixed(1),
            y: (y + KEY_H - 9).toFixed(1),
            width: 14,
            height: 2.5,
            rx: 1.25,
          });
          g.appendChild(bump);
        }

        // Numeric error badge (visible in heatmap mode when errors > 0)
        const badgeGroup = svgEl("g", { class: "kb-err-badge" });
        const pill = svgEl("rect", {
          class: "kb-err-pill",
          x: (x + w - 22).toFixed(1),
          y: (y + 4).toFixed(1),
          width: 18,
          height: 13,
          rx: 4,
        });
        const badgeText = svgEl("text", {
          class: "kb-err-text",
          x: (x + w - 13).toFixed(1),
          y: (y + 13.5).toFixed(1),
          "text-anchor": "middle",
        });
        badgeText.textContent = "";
        badgeGroup.appendChild(pill);
        badgeGroup.appendChild(badgeText);
        g.appendChild(badgeGroup);

        const title = svgEl("title", {});
        title.textContent = `${key.label} (${FINGER_META[key.finger].name})`;
        g.appendChild(title);

        svg.appendChild(g);
        this.keyNodes.set(key.id, g);
        this.badgeTextNodes.set(key.id, badgeText);
        x += w + GAP;
      }
    });

    this.container.replaceChildren(svg);
    this.svg = svg;
  }

  setFingerZones(enabled: boolean): void {
    this.showFingerZones = enabled;
    this.svg?.classList.toggle("kb-show-fingers", enabled);
  }

  setHeatmapVisible(enabled: boolean): void {
    this.showHeatmap = enabled;
    this.svg?.classList.toggle("kb-show-heatmap", enabled);
  }

  setTarget(target: CharKeyTarget | null): void {
    for (const prevId of this.activeTargetKeys) {
      const prevNode = this.keyNodes.get(prevId);
      prevNode?.classList.remove("is-next", "is-shift-next");
    }
    this.activeTargetKeys = [];

    if (!target) return;
    const mainNode = this.keyNodes.get(target.keyId);
    if (mainNode) {
      mainNode.classList.add("is-next");
      this.activeTargetKeys.push(target.keyId);
    }

    if (target.needsShift && target.shiftKeyId) {
      const shiftNode = this.keyNodes.get(target.shiftKeyId);
      if (shiftNode) {
        shiftNode.classList.add("is-shift-next");
        this.activeTargetKeys.push(target.shiftKeyId);
      }
    }

    if (target.needsAltGr) {
      const altNode = this.keyNodes.get("AltRight");
      if (altNode) {
        altNode.classList.add("is-shift-next");
        this.activeTargetKeys.push("AltRight");
      }
    }
  }

  flashKey(keyId: string, kind: "ok" | "wrong"): void {
    const node = this.keyNodes.get(keyId);
    if (!node) return;

    const prevTimer = this.flashTimers.get(keyId);
    if (prevTimer !== undefined) {
      window.clearTimeout(prevTimer);
    }

    node.classList.remove("is-pressed", "is-pressed-wrong");
    node.classList.add(kind === "wrong" ? "is-pressed-wrong" : "is-pressed");

    const timer = window.setTimeout(() => {
      node.classList.remove("is-pressed", "is-pressed-wrong");
      this.flashTimers.delete(keyId);
    }, 115);
    this.flashTimers.set(keyId, timer);
  }

  updateHeatmap(
    persistedStats: KeyErrorStat[],
    liveErrors: Record<string, number>
  ): void {
    const combined = new Map<string, number>();

    for (const item of persistedStats) {
      if (item.layout !== this.layoutId) continue;
      if (item.errors > 0) {
        combined.set(item.keyId, (combined.get(item.keyId) ?? 0) + item.errors);
      }
    }

    for (const [keyId, count] of Object.entries(liveErrors)) {
      if (count > 0) {
        combined.set(keyId, (combined.get(keyId) ?? 0) + count);
      }
    }

    let maxErrors = 0;
    for (const val of combined.values()) {
      if (val > maxErrors) maxErrors = val;
    }

    for (const [keyId, node] of this.keyNodes.entries()) {
      const count = combined.get(keyId) ?? 0;
      let level: "0" | "1" | "2" | "3" = "0";
      if (count > 0 && maxErrors > 0) {
        const ratio = count / maxErrors;
        if (count >= 5 && ratio >= 0.65) level = "3";
        else if (count >= 2 && ratio >= 0.32) level = "2";
        else level = "1";
      }
      node.setAttribute("data-heat", level);
      const textNode = this.badgeTextNodes.get(keyId);
      if (textNode) {
        textNode.textContent = count > 99 ? "99+" : count > 0 ? String(count) : "";
      }
    }
  }
}
