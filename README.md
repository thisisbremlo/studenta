# studenta.bremlo.uk

A curated directory of student benefits — free, freemium, and discounted tools, services, and offers you can claim with your student status. Built with React, TypeScript, Vite, and Tailwind CSS. Available in English and German.

## Development

```bash
bun install          # or: npm ci
bun run dev          # or: npm run dev — start dev server
bun run build        # client build + prerender every route into dist/
bun run build:spa    # client-only build without prerendered HTML
bun run typecheck
```

## Prerendering

`bun run build` runs four steps:

1. `vite build` produces the client bundle and `dist/index.html` shell.
2. `vite build --ssr src/entry-server.tsx --outDir dist-ssr` produces a server bundle (build-only, gitignored).
3. `node scripts/prerender.mjs` renders every route with `renderToString` and writes `dist/<route>.html` — 63 files covering the English and German home pages, all 17 categories, all 6 study packs, the verification guide, the changelog, the grounding page, the legal pages, the saved list and the 404 page. It stops the build when `src/lib/dataHealth.ts` reports a data error, and prints warnings (stale review months, missing German copy, offers without a review date).
4. `node scripts/generate-static.mjs` writes `dist/sitemap.xml`, `dist/llms.txt` and `dist/offers.json` from the same data, so counts, URLs and dates cannot drift from the catalog. The catalog count in `index.html` comes from `%OFFER_COUNT%`, which step 3 fills in.

The script also rewrites the route-specific `<html lang>`, title, description, robots, canonical, `hreflang` en/de/x-default and Open Graph tags, so the static HTML matches the URL before any JavaScript runs. `src/lib/meta.ts` is the shared source for those tags, used by both the prerenderer and `usePageMeta` in the browser.

`src/main.tsx` calls `hydrateRoot` when the container already has markup, so the prerendered page is hydrated rather than thrown away. Local-storage-dependent UI (saved list, counts, theme icon) is gated with `useMounted` so the first client render matches the server output.

Dev mode (`vite dev`) still renders client-side only; prerendering runs as part of the production build.

## Routes

- `/` and `/de` — directory with URL-synced filters (`q`, `cat`, `pricing`, `region`, `verify`, `sort`)
- `/category/:id` and `/de/category/:id` — category landing pages (17 categories)
- `/packs` and `/packs/:id` — curated study packs
- `/checklist` — saved offers (local storage, shareable via `?saved=id,id`)
- `/grounding` and `/de/grounding` — machine-readable facts for AI agents, indexed by `/llms.txt`
- `/verification` and `/de/nachweis` — how each student check works, with the offers that use it
- `/changelog` and `/de/neuigkeiten` — every offer by the month it was last checked
- `/legal-notice`, `/privacy-policy`, `/impressum`, `/datenschutz`
- `/sitemap.xml`, `/llms.txt` and `/offers.json` — generated on every build, not edited by hand

Filters are written to the address bar with `replaceState`, so a filtered view can be shared and the advertised `?q=` search action works. Prerendered routes resolve to `dist/<route>.html`. Everything else answers with `dist/404.html` and a real 404 status (`not_found_handling = "404-page"` in `wrangler.toml`). The 404 page is prerendered, marked `noindex` and stays out of the sitemap.

Each page is a dynamic import (`src/pages/load.tsx`), so the browser loads only the code of the route it shows. The prerenderer reads the Vite manifest and adds a `modulepreload` link for that page's chunk, so the page code arrives with the entry script and not one round trip later.

## Deployment (Cloudflare Workers static assets)

- **Install command:** `bun install --frozen-lockfile` — Cloudflare installs from `bun.lock`, so run `bun install` after any change to `package.json`. A new package added with npm only leaves `bun.lock` stale, and the deploy stops before the build starts.
- **Build command:** `bun run build` (or `npm run build`) — includes the prerender step
- **Output directory:** `dist` (only this directory is deployed; `dist-ssr` is build-only)
- `wrangler.toml` sets `not_found_handling = "404-page"`, so unknown paths answer with the prerendered 404 page and a 404 status.
- `public/_headers` sets long-lived caching for hashed assets and provider icons.
- Provider icons are self-hosted in `public/offers/` as 64 px WebP, so the browser makes no third-party logo requests. Add a new icon by putting a square WebP in that folder and adding the hostname to `src/data/favicons.ts`.

Connect the GitHub repository in Cloudflare and the site deploys on every push to `main`.

## Structure

- `src/entry-server.tsx` — SSR entry listing the prerendered routes
- `scripts/prerender.mjs` — writes static HTML with route-specific head tags
- `src/lib/meta.ts` — shared per-route title, description and robots metadata
- `src/data/benefits.ts` — all offers
- `src/data/categories.ts` — the 17 categories
- `src/data/counts.ts` — the offer count for page metadata, checked against the catalogue
- `src/data/offerMeta.ts` — per-offer region, verification method and review date
- `src/data/editorial.ts` — category landing copy and study packs
- `src/i18n/` — locale context and German translations
- `src/lib/` — router, filters, checklist, offer helpers, SEO metadata
- `src/pages/` — home, category, packs, checklist, grounding, legal and 404 pages, plus `load.tsx` with the per-route code split
- `src/data/favicons.ts` — hostname to provider icon map
- `scripts/check-links.mjs` — the scheduled provider-link check
- `vitest.config.ts` — test runner config
- `scripts/generate-static.mjs` — writes sitemap, `llms.txt` and the JSON dataset
- `src/lib/dataHealth.ts` — the data checks that gate the build
- `src/data/verification.ts` — plain-language copy for the student-check guide
- `src/data/site.ts` — origin and the page update date
- `public/fonts/` — self-hosted Inter (SIL OFL), with `OFL.txt`
- `src/pages/legal.tsx` — imprint and privacy policy (German legal requirements)
- `src/components/ContactForm.tsx` — contact form used by the legal pages

## Tests

`npm test` runs Vitest against the pure logic: stated-value parsing, month and money formatting, the URL router, the filter and search engine, the page metadata and the data checks. The tests use the real data, so a change that breaks an offer or a route fails them too.

## Link check

`npm run check:links` reads `dist/offers.json` and requests every provider URL (HEAD first, GET as fallback). It prints broken links and writes `link-report.json`. `401`, `403`, `405`, `406` and `429` count as blocked by the provider, not as broken. So does a timeout or a dropped connection after the retries: the host may just turn away scripts. A name that does not resolve, a bad certificate and a 404, 410 or 5xx stay broken. A HEAD answer of 404 or 410 is retried with GET, because some sites refuse HEAD.

`.github/workflows/link-check.yml` runs the same check every Monday and on demand. A broken link fails the run, so a dead offer is visible before a visitor finds it.

## Analytics

Page counts use Cloudflare Web Analytics. The beacon is off until a token exists:

1. Cloudflare dashboard → **Web Analytics** → add `studenta.bremlo.uk` and copy the beacon token.
2. Set `VITE_CF_ANALYTICS_TOKEN` as a build environment variable (Cloudflare Pages: Settings → Variables and secrets).
3. Rebuild. `index.html` injects the beacon only when the token is set; without it the guard in `index.html` stops the request.

`src/pages/legal.tsx` already describes the measurement, including the fact that it is off without a token. Keep the two in step.

## Contact form

The imprint and privacy pages render `ContactForm`. It posts `application/x-www-form-urlencoded` fields (`source`, `name`, `email`, `subject`, `message`, `locale`, `page`, `submitted_at`) to
`https://grabby.savault.de/submit?source=https://studenta.bremlo.uk/<slug>` as a cross-origin `no-cors` request, so no response is read back. Spam protection runs locally: a hidden `website` field, a 2.5 s minimum time between render and submit, and a 30 s per-browser rate limit. Every form also links `hi@bremlo.uk` with the typed message prefilled as a fallback.

Offer cards open the same form in a `<dialog>` (mounted only while open) through `src/components/ContactDialog.tsx`, prefilled with the offer name and provider URL and posted with `source` set to `/report/<offer-id>`.
