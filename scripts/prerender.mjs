import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SITE = "https://studenta.bremlo.uk";
const root = process.cwd();
const dist = path.join(root, "dist");
const ssrEntry = path.join(root, "dist-ssr", "entry-server.js");
const shellPath = path.join(dist, "index.html");

if (!fs.existsSync(shellPath)) {
  console.error("prerender: dist/index.html missing — run the client build first");
  process.exit(1);
}
if (!fs.existsSync(ssrEntry)) {
  console.error(`prerender: SSR bundle missing at ${ssrEntry}`);
  process.exit(1);
}

const ssr = await import(pathToFileURL(ssrEntry).href);

const health = ssr.checkData();
for (const warning of health.warnings) console.warn(`prerender: warning: ${warning}`);
if (health.errors.length > 0) {
  for (const error of health.errors) console.error(`prerender: error: ${error}`);
  console.error(`prerender: ${health.errors.length} data errors — build stopped`);
  process.exit(1);
}

const offerCount = ssr.siteData().benefits.length;
const baseHtml = fs
  .readFileSync(shellPath, "utf8")
  .replace(/%OFFER_COUNT%/g, String(offerCount));

if (!baseHtml.includes('<div id="root"></div>')) {
  console.error("prerender: root element not found in index.html");
  process.exit(1);
}

const escapeHtml = (value) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const replaceAttr = (html, pattern, value) =>
  html.replace(pattern, (_match, before, after) => `${before}${value}${after}`);

let written = 0;

for (const location of ssr.prerenderLocations()) {
  const meta = ssr.pageMeta(location);
  const routeUrl = ssr.routePath(location.route, location.locale);
  const canonical = `${SITE}${routeUrl}`;
  const english = `${SITE}${ssr.routePath(location.route, "en")}`;
  const german = `${SITE}${ssr.routePath(location.route, "de")}`;

  const body = ssr.render(location);
  if (body.length < 500) {
    throw new Error(`prerender: suspiciously short body for ${canonical}`);
  }

  const headReplacements = [
    [/(<meta name="description" content=")[^"]*(")/, escapeHtml(meta.description)],
    [/(<meta name="robots" content=")[^"]*(")/, meta.noindex ? "noindex, follow" : "index, follow"],
    [/(<link rel="canonical" href=")[^"]*(")/, canonical],
    [/(<link rel="alternate" hreflang="en" href=")[^"]*(")/, english],
    [/(<link rel="alternate" hreflang="de" href=")[^"]*(")/, german],
    [/(<link rel="alternate" hreflang="x-default" href=")[^"]*(")/, english],
    [/(<meta property="og:title" content=")[^"]*(")/, escapeHtml(meta.title)],
    [/(<meta property="og:description" content=")[^"]*(")/, escapeHtml(meta.description)],
    [/(<meta property="og:url" content=")[^"]*(")/, canonical],
    [/(<meta property="og:locale" content=")[^"]*(")/, location.locale === "de" ? "de_DE" : "en_US"],
    [
      /(<meta property="og:locale:alternate" content=")[^"]*(")/,
      location.locale === "de" ? "en_US" : "de_DE",
    ],
  ];

  let html = baseHtml
    .replace(/<html lang="[^"]*">/, `<html lang="${location.locale}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);

  for (const [pattern, value] of headReplacements) {
    html = replaceAttr(html, pattern, value);
  }

  html = html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);

  const relativePath = routeUrl === "/" ? "index.html" : `${routeUrl.slice(1)}.html`;
  const outputPath = path.join(dist, relativePath);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, html);
  written += 1;
}

console.log(`prerender: wrote ${written} HTML files to dist/`);
console.log(`prerender: data ok — latest review ${health.latestReview ?? "none"}`);
