import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";

const DIST_DIR = resolve(process.cwd(), "dist");
const INDEX_HTML = resolve(DIST_DIR, "index.html");
const MAX_INITIAL_JS_GZIP_BYTES = 60 * 1024; // 60 KiB strict budget
const MAX_INITIAL_CSS_GZIP_BYTES = 35 * 1024;

if (!existsSync(INDEX_HTML)) {
  console.error("Hata: dist/index.html bulunamadı. Önce `npm run build` çalıştırın.");
  process.exit(1);
}

const html = readFileSync(INDEX_HTML, "utf8");

function collectAssetRefs(pattern) {
  const refs = new Set();
  for (const match of html.matchAll(pattern)) {
    const raw = match[1];
    if (!raw || raw.startsWith("http://") || raw.startsWith("https://")) continue;
    const cleaned = raw.replace(/^\.\//, "").replace(/^\//, "");
    refs.add(cleaned);
  }
  return [...refs];
}

const jsRefs = [
  ...new Set([
    ...collectAssetRefs(/<script[^>]+type="module"[^>]+src="([^"]+)"/g),
    ...collectAssetRefs(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+)"/g),
  ]),
];

const cssRefs = collectAssetRefs(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g);

function measureFiles(refs) {
  let rawTotal = 0;
  let gzipTotal = 0;
  const rows = [];
  for (const rel of refs) {
    const abs = resolve(DIST_DIR, rel);
    const buf = readFileSync(abs);
    const gz = gzipSync(buf, { level: 9 });
    rawTotal += buf.length;
    gzipTotal += gz.length;
    rows.push({ file: rel, raw: buf.length, gzip: gz.length });
  }
  return { rawTotal, gzipTotal, rows };
}

const jsStats = measureFiles(jsRefs);
const cssStats = measureFiles(cssRefs);

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(2)} kB`;
}

console.log("\n=== BozkırEdu Klavye Bundle Bütçe Raporu ===");
console.log("\nBaşlangıç JS dosyaları:");
for (const row of jsStats.rows) {
  console.log(`  - ${row.file}: raw ${formatKB(row.raw)} | gzip ${formatKB(row.gzip)}`);
}
console.log(
  `  Toplam Başlangıç JS (gzip): ${formatKB(jsStats.gzipTotal)} / ${formatKB(MAX_INITIAL_JS_GZIP_BYTES)}`
);

console.log("\nBaşlangıç CSS dosyaları:");
for (const row of cssStats.rows) {
  console.log(`  - ${row.file}: raw ${formatKB(row.raw)} | gzip ${formatKB(row.gzip)}`);
}
console.log(
  `  Toplam Başlangıç CSS (gzip): ${formatKB(cssStats.gzipTotal)} / ${formatKB(MAX_INITIAL_CSS_GZIP_BYTES)}`
);

let failed = false;
if (jsStats.rows.length === 0) {
  console.error("\nBAŞARISIZ: Başlangıç JS dosyası bulunamadı.");
  failed = true;
}
if (jsStats.gzipTotal > MAX_INITIAL_JS_GZIP_BYTES) {
  console.error(
    `\nBAŞARISIZ: Başlangıç JS gzip boyutu (${formatKB(jsStats.gzipTotal)}) 60 kB sınırını aştı.`
  );
  failed = true;
}
if (cssStats.gzipTotal > MAX_INITIAL_CSS_GZIP_BYTES) {
  console.error(
    `\nBAŞARISIZ: Başlangıç CSS gzip boyutu (${formatKB(cssStats.gzipTotal)}) 35 kB sınırını aştı.`
  );
  failed = true;
}

if (failed) {
  process.exit(1);
}

console.log("\nBAŞARILI: Tüm bütçe sınırları içinde.\n");
