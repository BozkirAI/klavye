import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "@playwright/test";

const ROOT = process.cwd();
const DIST_DIR = resolve(ROOT, "dist");
const BRAND_DIR = resolve(ROOT, "public/brand");
const DOCS_ASSETS_DIR = resolve(ROOT, "docs/assets");
const FRAMES_DIR = resolve(ROOT, ".tmp-demo-frames");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

function startStaticServer(dir) {
  return new Promise((resolveServer) => {
    const server = createServer((req, res) => {
      const cleanUrl = (req.url || "/").split("?")[0];
      let relPath = cleanUrl === "/" ? "index.html" : cleanUrl.replace(/^\/+/, "");
      let filePath = resolve(dir, relPath);
      if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
        filePath = resolve(dir, "index.html");
      }
      const ext = extname(filePath);
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
      res.end(readFileSync(filePath));
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolveServer({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function launchBrowser() {
  const candidates = [
    {},
    { channel: "msedge" },
    { channel: "chrome" },
  ];
  let lastError = null;
  for (const opts of candidates) {
    try {
      return await chromium.launch({ headless: true, ...opts });
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

async function generateBrandPngs(browser) {
  mkdirSync(BRAND_DIR, { recursive: true });
  const svgRaw = readFileSync(resolve(BRAND_DIR, "favicon.svg"), "utf8");
  const iconPage = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
  await iconPage.setContent(`<!doctype html><html><body style="margin:0;width:512px;height:512px;display:flex;align-items:center;justify-content:center;background:#000">${svgRaw.replace("<svg ", '<svg width="512" height="512" ')}</body></html>`);
  await iconPage.screenshot({ path: resolve(BRAND_DIR, "icon-512.png") });
  await iconPage.setViewportSize({ width: 192, height: 192 });
  await iconPage.setContent(`<!doctype html><html><body style="margin:0;width:192px;height:192px;display:flex;align-items:center;justify-content:center;background:#000">${svgRaw.replace("<svg ", '<svg width="192" height="192" ')}</body></html>`);
  await iconPage.screenshot({ path: resolve(BRAND_DIR, "icon-192.png") });
  await iconPage.close();

  const ogPage = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await ogPage.setContent(`<!doctype html>
  <html lang="tr"><body style="margin:0;width:1200px;height:630px;background:#000;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;display:flex;flex-direction:column;justify-content:space-between;padding:64px 72px;box-sizing:border-box;background-image:radial-gradient(rgba(255,255,255,0.12) 1px,transparent 1px);background-size:24px 24px;">
    <div style="display:flex;align-items:center;justify-content:space-between;">
      <div style="font-size:38px;letter-spacing:-0.03em;"><span style="font-weight:300">Bozkır</span><span style="font-weight:800;font-style:italic">Edu</span> <span style="font-size:20px;font-weight:700;border:1px solid #333;background:#141414;padding:6px 14px;border-radius:8px;margin-left:10px;vertical-align:middle">Klavye</span></div>
      <div style="font-family:monospace;font-size:18px;color:#b0b0b0;border:1px solid #2b2b2b;background:#111;padding:8px 16px;border-radius:8px;">klavye.bozkiredu.org</div>
    </div>
    <div style="max-width:920px;">
      <h1 style="margin:0;font-size:62px;line-height:1.08;letter-spacing:-0.03em;"><span style="font-weight:300">Türkçe F ve Q </span><span style="font-weight:800;font-style:italic">on parmak</span><span style="font-weight:300"> ve Zabıt Kâtipliği stüdyosu</span></h1>
      <p style="margin:22px 0 0;font-size:24px;color:#b0b0b0;line-height:1.45;">Ücretsiz, reklamsız, sunucusuz ve %100 çevrimdışı PWA. Canlı ekran klavyesi, parmak bölgeleri, Python-JS-SQL kod hızı ve hata ısı haritası.</p>
    </div>
    <div style="display:flex;gap:14px;font-size:18px;font-weight:600;">
      <span style="padding:10px 18px;border-radius:10px;background:#fff;color:#000;">TR-F (TS 2117) · TR-Q</span>
      <span style="padding:10px 18px;border-radius:10px;border:1px solid #333;background:#141414;color:#fff;">1 & 3 dk Zabıt Kâtipliği</span>
      <span style="padding:10px 18px;border-radius:10px;border:1px solid #333;background:#141414;color:#fff;">Python · JS · SQL</span>
      <span style="padding:10px 18px;border-radius:10px;border:1px solid #333;background:#141414;color:#fff;">IndexedDB + JSON Yedek</span>
    </div>
  </body></html>`);
  await ogPage.screenshot({ path: resolve(BRAND_DIR, "og-cover.png") });
  await ogPage.close();

  // Copy updated PNGs into dist/brand too so current build has them immediately
  const distBrand = resolve(DIST_DIR, "brand");
  if (existsSync(distBrand)) {
    for (const f of ["icon-192.png", "icon-512.png", "og-cover.png"]) {
      const src = resolve(BRAND_DIR, f);
      const dst = resolve(distBrand, f);
      const data = readFileSync(src);
      const { writeFileSync } = await import("node:fs");
      writeFileSync(dst, data);
    }
  }
}

async function runVerificationAndRecord() {
  if (!existsSync(resolve(DIST_DIR, "index.html"))) {
    throw new Error("dist/index.html bulunamadı. Önce npm run build çalıştırın.");
  }

  const { server, url } = await startStaticServer(DIST_DIR);
  const browser = await launchBrowser();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  try {
    await generateBrandPngs(browser);

    const context = await browser.newContext({
      viewport: { width: 960, height: 540 },
      deviceScaleFactor: 1,
      colorScheme: "light",
    });
    const page = await context.newPage();

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(String(err));
    });
    page.on("response", (res) => {
      if (res.status() >= 400) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForSelector("#typing-stage", { state: "visible" });
    await page.waitForTimeout(300);

    // 1. Verify boot curtain dismissed
    const curtainCount = await page.locator("#boot-curtain").count();
    if (curtainCount > 0) {
      const ready = await page.locator("#boot-curtain").getAttribute("data-ready");
      if (ready !== "true") throw new Error("Boot perdesi kapanmadı.");
    }

    // Prepare demo.gif frame directory
    rmSync(FRAMES_DIR, { recursive: true, force: true });
    mkdirSync(FRAMES_DIR, { recursive: true });
    mkdirSync(DOCS_ASSETS_DIR, { recursive: true });
    let frameIdx = 0;
    const snap = async (repeat = 1) => {
      const basePath = join(FRAMES_DIR, `frame_${String(frameIdx).padStart(4, "0")}.png`);
      await page.screenshot({ path: basePath });
      frameIdx += 1;
      for (let r = 1; r < repeat; r += 1) {
        const dupPath = join(FRAMES_DIR, `frame_${String(frameIdx).padStart(4, "0")}.png`);
        const { copyFileSync } = await import("node:fs");
        copyFileSync(basePath, dupPath);
        frameIdx += 1;
      }
    };

    // Frame 1: Initial Hız Testi (Türkçe 200, TR-F, light mode)
    await snap(5);

    // 2. Verify F vs Q SVG keyboard layout keys & Hız Testi (Türkçe 200 + Tempo İmleci + Tab+Enter)
    const fHomeA = await page.locator('.kb-key[data-key-id="KeyF"] .kb-key-main').textContent();
    if (fHomeA !== "A") throw new Error(`TR-F KeyF beklenen A, gelen: ${fHomeA}`);

    // Enable Pacer (60 WPM) and switch to Türkçe 500 + Noktalama + 25 kelime, then test Tab+Enter shuffle
    await page.selectOption("#pacer-select", "60");
    await page.click('[data-word-pool="tr-500"]');
    await page.click('[data-word-count="25"]');
    await page.click('[data-word-toggle="wordPunctuation"]');
    await page.waitForTimeout(120);
    const beforeShuffle = await page.locator("#typing-text").textContent();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(120);
    const afterShuffle = await page.locator("#typing-text").textContent();
    if (!afterShuffle || afterShuffle === beforeShuffle) {
      throw new Error("Tab + Enter yeni kelime karışımı üretmedi.");
    }

    // Type live in Hız Testi with 2 intentional errors for heatmap + live pacer caret
    const snippetToType = afterShuffle.slice(0, 26);
    for (let i = 0; i < snippetToType.length; i += 1) {
      const ch = i === 6 || i === 15 ? "z" : snippetToType[i];
      await page.keyboard.type(ch, { delay: 18 });
      if (i % 5 === 0) await snap(2);
    }

    const pacerVisible = await page.locator("#pacer-cue").isVisible();
    if (!pacerVisible) throw new Error("Tempo imleci göstergesi görünmedi.");

    // Verify metrics updated
    const errVal = Number(await page.locator("#metric-err").textContent());
    if (errVal < 2) throw new Error(`Hata sayacı artmadı: ${errVal}`);

    // Toggle Error Heatmap on SVG keyboard
    await page.click("#btn-toggle-heatmap");
    await page.waitForTimeout(150);
    await snap(5);

    // 2b. Switch to On Parmak lessons and verify
    await page.click('.mode-tab[data-mode="lessons"]');
    await page.waitForTimeout(120);
    await snap(3);

    // 3. Switch to TR-Q layout and verify KeyF becomes F
    await page.click('.layout-opt[data-layout="tr-q"]');
    await page.waitForTimeout(150);
    const qHomeF = await page.locator('.kb-key[data-key-id="KeyF"] .kb-key-main').textContent();
    if (qHomeF !== "F") throw new Error(`TR-Q KeyF beklenen F, gelen: ${qHomeF}`);
    await snap(4);

    // 4. Switch to Zabıt Kâtipliği mode (3 dk & 1 dk)
    await page.click('.mode-tab[data-mode="zabit"]');
    await page.waitForTimeout(150);
    await snap(4);
    await page.click('[data-duration="60"]');
    await page.waitForTimeout(150);

    // 5. Switch to Kod Yazma mode (Python / JS / SQL) and test full Python typing (Space, Windows AltGr [ ], Enter, Tab indent)
    await page.click('.mode-tab[data-mode="code"]');
    await page.waitForTimeout(150);
    await snap(3);

    // Type immediately without clicking #typing-stage (verifies mode tab transfers focus and Space works!)
    await page.keyboard.type("def ikili_arama(liste: list", { delay: 12 });
    // Simulate Windows AltGr (sets BOTH ctrlKey and altKey to true!) for '[' and ']'
    await page.evaluate(() => {
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "[",
          code: "Digit8",
          ctrlKey: true,
          altKey: true,
          bubbles: true,
          cancelable: true,
        })
      );
    });
    await page.keyboard.type("int", { delay: 12 });
    await page.evaluate(() => {
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "]",
          code: "Digit9",
          ctrlKey: true,
          altKey: true,
          bubbles: true,
          cancelable: true,
        })
      );
    });
    await page.keyboard.type(", hedef: int) -> int:", { delay: 12 });
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab"); // 4-space Python indent in 1 Tab!
    await page.keyboard.type("sol = 0", { delay: 12 });

    const pyErr = Number(await page.locator("#metric-err").textContent());
    const pyCorrectCount = await page.locator("#typing-text .ch-correct").count();
    if (pyErr !== 0 || pyCorrectCount < 60) {
      throw new Error(`Python kod yazma testi başarısız: doğru=${pyCorrectCount}, hata=${pyErr}`);
    }
    await snap(4);

    // 6. Toggle Dark mode (OLED Siyah / Beyaz)
    await page.click("#btn-theme-toggle");
    await page.waitForTimeout(200);
    const themeAttr = await page.locator("html").getAttribute("data-theme");
    if (themeAttr !== "dark") throw new Error(`Koyu tema geçişi başarısız: ${themeAttr}`);
    await snap(5);

    // 7. Complete two short sessions in Özel Metin mode so Daily Chart shows trend line + missed keys
    await page.click('.mode-tab[data-mode="custom"]');
    await page.waitForTimeout(150);
    const custom1 = "BozkırEdu Klavye hız testi";
    await page.fill("#custom-text-input", custom1);
    await page.click("#btn-custom-apply");
    await page.waitForTimeout(120);
    await page.click("#typing-stage");
    for (let i = 0; i < custom1.length; i += 1) {
      const ch = i === 10 ? "x" : custom1[i];
      await page.keyboard.type(ch, { delay: 95 });
      if (i % 7 === 0) await snap(2);
    }
    await page.waitForSelector(".result-banner", { state: "visible" });
    const sessionSvgCount = await page.locator(".session-chart-box svg.chart-svg").count();
    if (sessionSvgCount !== 1) throw new Error("Oturum sonu saniye bazlı SVG grafiği çizilmedi.");
    await snap(5);

    // Second session faster & cleaner so trend line climbs nicely
    await page.click("[data-result-retry]");
    await page.waitForTimeout(100);
    await page.click("#typing-stage");
    for (let i = 0; i < custom1.length; i += 1) {
      await page.keyboard.type(custom1[i], { delay: 14 });
    }
    await page.waitForSelector(".result-banner", { state: "visible" });
    await snap(4);

    // Scroll to Daily Progress SVG Chart & History in dark mode, and test Weak-Key auto drill button
    await page.locator(".analytics-grid").scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    const chartCount = await page.locator("#daily-chart-slot svg.chart-svg").count();
    if (chartCount !== 1) throw new Error("Günlük gelişim SVG grafiği çizilmedi.");
    const missedCount = await page.locator("#missed-keys-slot .missed-item").count();
    if (missedCount < 1) throw new Error("En çok hata yapılan tuşlar listesi oluşmadı.");
    await snap(6);

    await page.click("#btn-practice-weak");
    await page.waitForTimeout(150);
    const weakMeta = await page.locator("#exercise-meta").textContent();
    if (!weakMeta || !weakMeta.includes("Zayıf Tuş")) {
      throw new Error(`Zayıf tuş antrenmanı açılmadı: ${weakMeta}`);
    }
    await snap(3);

    // 8. Verify Settings modal (10 themes + backup) & Web Audio toggle
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(120);
    await page.click("#btn-sound-toggle");
    const soundPressed = await page.locator("#btn-sound-toggle").getAttribute("aria-pressed");
    if (soundPressed !== "true") throw new Error("Ses açma düğmesi güncellenmedi.");

    await page.click("#btn-open-settings");
    await page.waitForSelector("#settings-dialog[open]");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.click("[data-action='export-json']"),
    ]);
    if (!download.suggestedFilename().endsWith(".json")) {
      throw new Error(`Beklenmeyen yedek dosya adı: ${download.suggestedFilename()}`);
    }
    await page.click('[data-theme-id="terminal"]');
    await page.waitForTimeout(180);
    await snap(5);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);

    // 9. Mobile 320px viewport overflow check
    await page.setViewportSize({ width: 320, height: 640 });
    await page.waitForTimeout(150);
    const overflow320 = await page.evaluate(() => {
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    });
    if (overflow320 > 2) {
      throw new Error(`320px mobilde yatay taşma tespit edildi: ${overflow320}px`);
    }

    // 10. Encode 960x540 docs/assets/demo.gif via ffmpeg
    const palettePath = join(FRAMES_DIR, "palette.png");
    const gifPath = resolve(DOCS_ASSETS_DIR, "demo.gif");
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-framerate",
        "4",
        "-i",
        join(FRAMES_DIR, "frame_%04d.png"),
        "-vf",
        "scale=960:540:flags=lanczos,palettegen=max_colors=128:stats_mode=diff",
        palettePath,
      ],
      { stdio: "pipe" }
    );
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-framerate",
        "4",
        "-i",
        join(FRAMES_DIR, "frame_%04d.png"),
        "-i",
        palettePath,
        "-lavfi",
        "scale=960:540:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3",
        gifPath,
      ],
      { stdio: "pipe" }
    );

    if (consoleErrors.length > 0) {
      throw new Error(`Konsol hataları bulundu:\n${consoleErrors.join("\n")}`);
    }
    if (pageErrors.length > 0) {
      throw new Error(`Sayfa hataları bulundu:\n${pageErrors.join("\n")}`);
    }
    if (failedRequests.length > 0) {
      throw new Error(`Başarısız ağ istekleri:\n${failedRequests.join("\n")}`);
    }

    const gifBytes = statSync(gifPath).size;
    console.log(
      `Playwright doğrulaması TAMAMLANDI: 0 konsol hatası, 0 sayfa hatası, 0 ağ hatası, 320px taşma ${overflow320}px.`
    );
    console.log(
      `demo.gif oluşturuldu: docs/assets/demo.gif (${(gifBytes / 1024).toFixed(1)} kB, 960x540)`
    );
  } finally {
    rmSync(FRAMES_DIR, { recursive: true, force: true });
    await browser.close();
    server.close();
  }
}

runVerificationAndRecord().catch((err) => {
  console.error(err);
  process.exit(1);
});
