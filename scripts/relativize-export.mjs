#!/usr/bin/env node
/**
 * Make the static export safe to host under an arbitrary nested path
 * (deploy_website uploads the bundle behind a nested S3/proxy prefix, so any
 * absolute `/...` reference resolves against the wrong origin root).
 *
 * `assetPrefix: "."` in next.config.mjs already relativises everything Next
 * owns (`/_next/...`, the webpack runtime publicPath, the CSS <link>). This pass
 * only rewrites the hand-authored public-folder references Next does not touch:
 *
 *   "/brand/x.png"  -> "brand/x.png"
 *   "/icon.png?abc" -> "icon.png?abc"
 *   url(/brand/x)   -> url(<relative hops back to root>/brand/x)
 *
 * It is deliberately conservative: it only matches a leading slash that is
 * immediately preceded by a quote, `(`, or `,` — so it can never corrupt a
 * regular expression, an absolute external URL, or unrelated JS.
 *
 * Idempotent: running it twice is a no-op. Only ever touches ./out.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, dirname, sep } from "node:path";

const OUT = process.argv[2] ?? "out";
const TEXT = /\.(html|js|css|txt|json|xml|webmanifest)$/i;
/** Root-relative public assets that exist in ./public (plus generated icons). */
const ROOTS = ["brand", "icon.png", "icon.svg", "favicon.ico", "og-image.jpg", "robots.txt", "sitemap.xml"];

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) walk(p, acc);
    else if (TEXT.test(name)) acc.push(p);
  }
  return acc;
}

/** How many directory hops from a file back up to the export root. */
function hops(file) {
  const rel = relative(OUT, dirname(file));
  if (!rel || rel === ".") return "";
  return rel.split(sep).map(() => "..").join("/") + "/";
}

let changed = 0;
const report = [];

for (const file of walk(OUT)) {
  const before = readFileSync(file, "utf8");
  let after = before;
  const up = hops(file);
  const isCss = file.endsWith(".css");

  for (const root of ROOTS) {
    // Quoted / parenthesised absolute references only.
    const re = new RegExp(`(["'\`(,])\\/(${root.replace(".", "\\.")})`, "g");
    after = after.replace(re, (_m, lead, name) => `${lead}${up}${name}`);
  }

  if (isCss) {
    // Bare url(/brand/...) without quotes is covered above via the "(" lead.
    after = after.replace(/url\(\s*\/(brand|icon)/g, (_m, name) => `url(${up}${name}`);
  }

  if (after !== before) {
    writeFileSync(file, after);
    changed++;
    report.push(relative(OUT, file));
  }
}

// Verification: no absolute root-relative asset reference may survive.
const offenders = [];
for (const file of walk(OUT)) {
  const src = readFileSync(file, "utf8");
  const bad = [
    ...src.matchAll(/(?:src|href)\s*=\s*["']\/(?!\/)([^"']*)["']/g),
    ...src.matchAll(/url\(\s*["']?\/(?!\/)([^"')]*)/g),
  ]
    .map((m) => m[1])
    .filter((p) => p && !p.startsWith("#"));
  if (bad.length) offenders.push(`${relative(OUT, file)}: ${[...new Set(bad)].join(", ")}`);
}

console.log(`relativize-export: rewrote ${changed} file(s)`);
for (const r of report) console.log(`  - ${r}`);
if (offenders.length) {
  console.error("relativize-export: absolute asset references remain:");
  for (const o of offenders) console.error(`  ! ${o}`);
  process.exit(1);
}
console.log("relativize-export: no absolute asset references remain");
