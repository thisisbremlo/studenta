import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Writes the files that must never drift from the data: sitemap.xml,
 * llms.txt and the public dataset offers.json. Runs after the prerender,
 * so the page list is the same list that was actually written.
 */

const root = process.cwd();
const dist = path.join(root, "dist");
const ssrEntry = path.join(root, "dist-ssr", "entry-server.js");

if (!fs.existsSync(dist)) {
  console.error("generate-static: dist/ missing — run the build first");
  process.exit(1);
}
if (!fs.existsSync(ssrEntry)) {
  console.error(`generate-static: SSR bundle missing at ${ssrEntry}`);
  process.exit(1);
}

const ssr = await import(pathToFileURL(ssrEntry).href);
const data = ssr.siteData();
const SITE = data.origin;

const escape = (value) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const reviews = Object.values(data.offerMeta)
  .map((meta) => meta.verifiedAt)
  .filter(Boolean)
  .sort();
const latestReview = reviews.at(-1) ?? data.updated;
const earliestReview = reviews[0] ?? data.updated;

/* ---------------------------------------------------------------- sitemap */

const pages = [];
const seen = new Set();

for (const location of ssr.prerenderLocations()) {
  if (ssr.pageMeta(location).noindex) continue;
  const url = `${SITE}${ssr.routePath(location.route, location.locale)}`;
  if (seen.has(url)) continue;
  seen.add(url);

  const name = location.route.name;
  pages.push({
    url,
    english: `${SITE}${ssr.routePath(location.route, "en")}`,
    german: `${SITE}${ssr.routePath(location.route, "de")}`,
    priority:
      name === "home"
        ? "1.0"
        : name === "category"
          ? "0.8"
          : name === "packs" || name === "pack"
            ? "0.7"
            : "0.5",
    changefreq: name === "home" ? "weekly" : "monthly",
    // Offer pages change when the offers do; the rest when the copy does.
    lastmod: ["home", "category", "packs", "pack"].includes(name)
      ? `${latestReview}-01`
      : data.updated,
  });
}

pages.sort((a, b) => a.url.localeCompare(b.url));

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...pages.map((page) =>
    [
      "  <url>",
      `    <loc>${escape(page.url)}</loc>`,
      `    <lastmod>${page.lastmod}</lastmod>`,
      `    <changefreq>${page.changefreq}</changefreq>`,
      `    <priority>${page.priority}</priority>`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${escape(page.english)}"/>`,
      `    <xhtml:link rel="alternate" hreflang="de" href="${escape(page.german)}"/>`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escape(page.english)}"/>`,
      "  </url>",
    ].join("\n"),
  ),
  "</urlset>",
  "",
].join("\n");

/* ------------------------------------------------------------------ llms */

const offers = data.benefits.length;
const categories = data.categories.length;
const packs = data.packs.length;

const llms = `# studenta.bremlo.uk

> Free, curated directory of ${offers} student benefits — software, streaming, banking, mobility, fitness, culture and more — in English and German.

Canonical: ${SITE}/
Grounding page: ${SITE}/grounding
Dataset: ${SITE}/offers.json
Sitemap: ${SITE}/sitemap.xml
Last updated: ${data.updated}
Offers last reviewed: ${latestReview}

## What this site is

studenta.bremlo.uk is a free informational directory of offers students can claim with their student status. It describes each offer and links to the provider. It is not a shop, does not broker contracts, and has no user accounts. Eligibility, prices and contract terms belong to the respective provider.

The catalog currently lists ${offers} offers in ${categories} categories, plus ${packs} study packs. Offers are labelled free, freemium or paid, and may carry region, student-check method, partner-bundle and review-month metadata.

## Key URLs

- [English directory](${SITE}/)
- [German directory](${SITE}/de)
- [Grounding for AI agents](${SITE}/grounding)
- [How students prove their status](${SITE}/verification)
- [What changed, by review month](${SITE}/changelog)
- [Study packs](${SITE}/packs)
- [Full dataset as JSON](${SITE}/offers.json)
- [Sitemap](${SITE}/sitemap.xml)
- [Legal notice](${SITE}/legal-notice)
- [Privacy policy](${SITE}/privacy-policy)

Category and pack pages follow \`/category/<id>\` and \`/packs/<id>\`, with \`/de\` prefixes for German. The directory accepts \`q\`, \`cat\`, \`pricing\`, \`region\`, \`verify\` and \`sort\` query parameters. The verification guide uses the German path \`/de/nachweis\`, the changelog \`/de/neuigkeiten\`.

## Data notes

- Prices, discounts and eligibility are snapshots and can change without notice. Verify current terms on the provider's page.
- The stated value is the provider's figure, not converted and not guaranteed.
- Region metadata is recorded only where the offer copy supports it; absent means treated as worldwide.
- Student-check methods are recorded only where the offer copy names them.
- Offer metadata was reviewed between ${earliestReview} and ${latestReview} — each offer carries its own month; the site itself was updated in ${data.updated}.

## Using the data

${SITE}/offers.json carries every offer with both language versions, its category, pricing, stated value, provider URL and the metadata fields above. It is published under CC BY 4.0: reuse it, name studenta.bremlo.uk and link back.

## Citation

Cite as: studenta.bremlo.uk — Grounding for AI agents, accessed YYYY-MM-DD, ${SITE}/grounding. For an individual offer, name the provider and link both the offer page and the provider URL.

## Technical notes

- No tracking cookies and no user accounts.
- Page counts may use Cloudflare Web Analytics, and only when a measurement token is configured at build time: cookie-free, aggregated, no profiles and no cross-site tracking.
- Theme and saved-list preferences live only in the browser's local storage.
- Fonts and provider icons are self-hosted; no third-party font or logo requests.
- \`/checklist\` is local-only and marked \`noindex\`.

## Contact

Corrections: hi@bremlo.uk
`;

/* ---------------------------------------------------------------- dataset */

const dataset = {
  site: SITE,
  name: "studenta.bremlo.uk",
  description:
    "Free, curated directory of student benefits in English and German. Offers, prices and eligibility belong to the providers.",
  updated: data.updated,
  lastReviewed: latestReview,
  reviewedBetween: { from: earliestReview, to: latestReview },
  license: {
    name: "CC BY 4.0",
    url: "https://creativecommons.org/licenses/by/4.0/",
    attribution: "studenta.bremlo.uk",
  },
  notes: [
    "Stated values are the provider's own figures in the currency named in the offer copy. The English and German copies may name different currencies and are not converted here.",
    "Region and verification metadata are recorded only where the offer copy supports it; absent means unknown, not 'not available'.",
  ],
  counts: { offers, categories, packs },
  categories: data.categories.map((category) => ({
    id: category.id,
    label: category.label,
    labelDe: category.labelDe,
  })),
  packs: data.packs.map((pack) => ({
    id: pack.id,
    title: pack.title,
    titleDe: pack.titleDe,
    offers: pack.offerIds,
  })),
  offers: data.benefits.map((offer) => {
    const meta = data.offerMeta[offer.id] ?? {};
    const de = data.translations.de?.[offer.id] ?? {};
    return {
      id: offer.id,
      name: offer.name,
      nameDe: de.name ?? offer.name,
      category: offer.category,
      pricing: offer.pricing,
      tagline: offer.tagline,
      taglineDe: de.tagline ?? offer.tagline,
      description: offer.description,
      descriptionDe: de.description ?? offer.description,
      offer: offer.offer,
      offerDe: de.offer ?? offer.offer,
      value: offer.value,
      valueDe: de.value ?? offer.value,
      url: offer.url,
      featured: Boolean(offer.featured),
      region: meta.regions ?? ["global"],
      verification: meta.verification ?? null,
      bundle: meta.bundle ?? null,
      verifiedAt: meta.verifiedAt ?? null,
    };
  }),
};

/* ------------------------------------------------------------------ write */

fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);
fs.writeFileSync(path.join(dist, "llms.txt"), llms);
fs.writeFileSync(path.join(dist, "offers.json"), `${JSON.stringify(dataset, null, 2)}\n`);

console.log(
  `generate-static: sitemap.xml (${pages.length} URLs), llms.txt, offers.json (${offers} offers)`,
);
