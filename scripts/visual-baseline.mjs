#!/usr/bin/env node
/**
 * Visual-regression harness.
 *
 *   node scripts/visual-baseline.mjs              capture the baseline
 *   node scripts/visual-baseline.mjs --compare    capture and diff against it
 *
 * Every phase from here on changes shared components. This is how we tell an
 * intended change from an accidental one, rather than reading the diff and
 * hoping. Deliberately 1x and 4 breakpoints — scripts/capture-screenshots.mjs
 * remains the 3x/300dpi design-capture tool and is not touched.
 */
import { chromium } from "playwright";
import { mkdir, readdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const BASE =
  process.argv.find((a) => a.startsWith("--base="))?.slice(7) ||
  process.env.BASE_URL ||
  "http://127.0.0.1:4173";
const COMPARE = process.argv.includes("--compare");
const ROOT = ".visual";
const OUT = path.join(ROOT, COMPARE ? "current" : "baseline");

const BREAKPOINTS = [
  { name: "1440", width: 1440, height: 900 },
  { name: "768", width: 768, height: 900 },
  { name: "375", width: 375, height: 812 },
];

const ROUTES = [
  "/", "/transactions", "/wallets", "/clients", "/rule-engine",
  "/data-anomaly-detection", "/wallet-ingestion", "/irs-8949", "/gain-loss",
  "/exports", "/settings", "/preferences", "/my-account", "/help",
  "/keyboard-shortcuts", "/zzz-does-not-exist",
];

const slug = (route) => (route === "/" ? "dashboard" : route.replace(/^\//, "").replace(/\//g, "-"));

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
for (const bp of BREAKPOINTS) {
  const page = await browser.newPage({ viewport: { width: bp.width, height: bp.height } });
  for (const route of ROUTES) {
    await page.goto(`${BASE}${route}`, { waitUntil: "load" });
    await page.waitForTimeout(250);
    process.stdout.write(` \n`);
    await page.screenshot({
      path: path.join(OUT, `${slug(route)}@${bp.name}.png`),
      fullPage: bp.name === "1440",
    });
  }
  await page.close();
}
await browser.close();

if (!COMPARE) {
  const files = await readdir(OUT);
  console.log(`Baseline captured: ${files.length} screenshots in ${OUT}`);
  process.exit(0);
}

const baselineDir = path.join(ROOT, "baseline");
if (!existsSync(baselineDir)) {
  console.error("No baseline to compare against. Run without --compare first.");
  process.exit(2);
}

const changed = [];
for (const file of await readdir(OUT)) {
  const a = path.join(baselineDir, file);
  const b = path.join(OUT, file);
  if (!existsSync(a)) {
    changed.push(`${file}  (new)`);
    continue;
  }
  const [ia, ib] = await Promise.all([
    sharp(a).raw().toBuffer({ resolveWithObject: true }),
    sharp(b).raw().toBuffer({ resolveWithObject: true }),
  ]);
  if (ia.info.width !== ib.info.width || ia.info.height !== ib.info.height) {
    changed.push(`${file}  (size ${ia.info.width}x${ia.info.height} -> ${ib.info.width}x${ib.info.height})`);
    continue;
  }
  let diff = 0;
  for (let i = 0; i < ia.data.length; i += 4) {
    if (
      ia.data[i] !== ib.data[i] ||
      ia.data[i + 1] !== ib.data[i + 1] ||
      ia.data[i + 2] !== ib.data[i + 2]
    ) diff++;
  }
  const pct = (diff / (ia.info.width * ia.info.height)) * 100;
  if (pct > 0.1) changed.push(`${file}  ${pct.toFixed(2)}% pixels changed`);
}

if (changed.length === 0) {
  console.log("No visual change above 0.1% threshold.");
} else {
  console.log(`${changed.length} screens changed — review each:\n`);
  console.log(changed.map((c) => `  ${c}`).join("\n"));
}
