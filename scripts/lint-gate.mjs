#!/usr/bin/env node
/**
 * Phase 0 token guard.
 *
 * `pnpm lint` reports every raw-palette literal, including the pre-existing
 * ones. That number only goes down (Phase 6 sweeps it to zero), so CI cannot
 * gate on "zero" yet. This gate compares against eslint-baseline.json and fails
 * only when a file gains NEW violations — which is the actual requirement:
 * tokens become a constraint, and the existing debt is paid down on schedule.
 */
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const BASELINE = "eslint-baseline.json";

if (!existsSync(BASELINE)) {
  console.error(`Missing ${BASELINE}. Run: pnpm lint:baseline`);
  process.exit(2);
}

const baseline = JSON.parse(readFileSync(BASELINE, "utf8"));

let raw = "[]";
try {
  raw = execFileSync(
    "node",
    ["node_modules/eslint/bin/eslint.js", "client", "--format", "json"],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
} catch (error) {
  // ESLint exits non-zero when violations exist; the JSON is still on stdout.
  raw = error.stdout || "[]";
}

const cwd = `${process.cwd()}/`;
const current = {};
for (const file of JSON.parse(raw)) {
  if (file.errorCount > 0) {
    current[file.filePath.replace(cwd, "")] = file.errorCount;
  }
}

const regressions = [];
for (const [file, count] of Object.entries(current)) {
  const allowed = baseline.files[file] ?? 0;
  if (count > allowed) {
    regressions.push(`  ${file}: ${count} (baseline ${allowed})`);
  }
}

const total = Object.values(current).reduce((a, b) => a + b, 0);

if (regressions.length > 0) {
  console.error("New raw-palette literals introduced:\n");
  console.error(regressions.join("\n"));
  console.error(
    "\nUse a design token from client/global.css instead of a raw Tailwind palette class.",
  );
  process.exit(1);
}

const improvement = baseline.total - total;
console.log(
  `Token guard OK — ${total} raw-palette literals (baseline ${baseline.total}` +
    (improvement > 0 ? `, ${improvement} fewer` : "") +
    `).`,
);
