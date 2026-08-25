#!/usr/bin/env node
/**
 * Runs axe-core against every navigable route and writes a11y-baseline.json.
 *
 * Phase 0 records the baseline only — nothing is fixed here. Phase 7 gates on
 * zero violations; until then this file is how we know whether a change made
 * accessibility better or worse, instead of asserting it.
 *
 * Usage:  node scripts/a11y-baseline.mjs [--base=http://localhost:4173]
 */
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");
const axeSource = readFileSync(axePath, "utf8");

const base =
  process.argv.find((a) => a.startsWith("--base="))?.slice(7) ||
  process.env.BASE_URL ||
  "http://localhost:4173";

// Kept in sync with client/routes/manifest.ts by tests/a11y.test.ts.
const ROUTES = [
  "/",
  "/transactions",
  "/wallets",
  "/clients",
  "/rule-engine",
  "/data-anomaly-detection",
  "/wallet-ingestion",
  "/irs-8949",
  "/gain-loss",
  "/exports",
  "/settings",
  "/preferences",
  "/my-account",
  "/help",
  "/keyboard-shortcuts",
  "/zzz-does-not-exist",
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const report = { base, tags: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"], routes: {} };

for (const route of ROUTES) {
  const response = await page.goto(`${base}${route}`, {
    waitUntil: "networkidle",
  });
  const status = response?.status() ?? 0;
  await page.waitForTimeout(400);
  await page.evaluate(axeSource);
  const results = await page.evaluate(
    (tags) => window.axe.run(document, { runOnly: { type: "tag", values: tags } }),
    report.tags,
  );

  const byRule = {};
  for (const violation of results.violations) {
    byRule[violation.id] = {
      impact: violation.impact,
      nodes: violation.nodes.length,
    };
  }

  report.routes[route] = {
    httpStatus: status,
    violationCount: results.violations.reduce((n, v) => n + v.nodes.length, 0),
    rules: byRule,
  };

  console.log(
    `${route.padEnd(28)} ${String(status).padEnd(4)} ${report.routes[route].violationCount} violations`,
  );
}

await browser.close();

report.total = Object.values(report.routes).reduce(
  (n, r) => n + r.violationCount,
  0,
);
writeFileSync("a11y-baseline.json", `${JSON.stringify(report, null, 2)}\n`);
console.log(`\nTotal: ${report.total} violations across ${ROUTES.length} routes`);
