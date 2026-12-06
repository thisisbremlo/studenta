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

`bun run build` runs three steps:

1. `vite build` produces the client bundle and `dist/index.html` shell.
2. `vite build --ssr src/entry-server.tsx --outDir dist-ssr` produces a server bundle (build-only, gitignored).
3. `node scripts/prerender.mjs` renders every route with `renderToString` and writes `dist/<route>.html` — 56 files covering the English and German home pages, all 17 categories, all 6 study packs, the legal pages and the saved list.

The script also rewrites the route-specific `<html lang>`, title, description, robots, canonical, `hreflang` en/de/x-default and Open Graph tags, so the static HTML matches the URL before any JavaScript runs. `src/lib/meta.ts` is the shared source for those tags, used by both the prerenderer and `usePageMeta` in the browser.

`src/main.tsx` calls `hydrateRoot` when the container already has markup, so the prerendered page is hydrated rather than thrown away. Local-storage-dependent UI (saved list, counts, theme icon) is gated with `useMounted` so the first client render matches the server output.

Dev mode (`vite dev`) still renders client-side only; prerendering runs as part of the production build.

## Routes

- `/` and `/de` — directory with URL-synced filters (`q`, `cat`, `pricing`, `region`, `verify`, `sort`)
- `/category/:id` and `/de/category/:id` — category landing pages (17 categories)
- `/packs` and `/packs/:id` — curated study packs
- `/checklist` — saved offers (local storage, shareable via `?saved=id,id`)
- `/grounding` and `/de/grounding` — machine-readable facts for AI agents, indexed by `/llms.txt`
- `/legal-notice`, `/privacy-policy`, `/impressum`, `/datenschutz`

Filters are written to the address bar with `replaceState`, so a filtered view can be shared and the advertised `?q=` search action works. Prerendered routes resolve to `dist/<route>.html`; everything else (query variants, trailing-slash URLs, aliases) falls back to the SPA shell via `not_found_handling` in `wrangler.toml`.

## Deployment (Cloudflare Workers static assets)

- **Build command:** `bun run build` (or `npm run build`) — includes the prerender step
- **Output directory:** `dist` (only this directory is deployed; `dist-ssr` is build-only)
- `wrangler.toml` sets `not_found_handling = "single-page-application"` for non-prerendered paths.
- `public/_headers` sets long-lived caching for hashed assets and provider icons.
- Provider icons are self-hosted in `public/offers/`, so the browser makes no third-party logo requests.

Connect the GitHub repository in Cloudflare and the site deploys on every push to `main`.

## Structure

- `src/entry-server.tsx` — SSR entry listing the prerendered routes
- `scripts/prerender.mjs` — writes static HTML with route-specific head tags
- `src/lib/meta.ts` — shared per-route title, description and robots metadata
- `src/data/benefits.ts` — all offers and categories
- `src/data/offerMeta.ts` — per-offer region, verification method and review date
- `src/data/editorial.ts` — category landing copy and study packs
- `src/i18n/` — locale context and German translations
- `src/lib/` — router, filters, checklist, offer helpers, SEO metadata
- `src/pages/` — home, category, packs, checklist, grounding and legal pages
- `public/llms.txt` — AI-agent entry point pointing at the grounding page and sitemap
- `public/fonts/` — self-hosted Inter (SIL OFL), with `OFL.txt`
- `src/pages/legal.tsx` — imprint and privacy policy (German legal requirements)
- `src/components/ContactForm.tsx` — contact form used by the legal pages

## Contact form

The imprint and privacy pages render `ContactForm`. It posts `application/x-www-form-urlencoded` fields (`source`, `name`, `email`, `subject`, `message`, `locale`, `page`, `submitted_at`) to
`https://grabby.savault.de/submit?source=https://studenta.bremlo.uk/<slug>` as a cross-origin `no-cors` request, so no response is read back. Spam protection runs locally: a hidden `website` field, a 2.5 s minimum time between render and submit, and a 30 s per-browser rate limit. Every form also links `hi@bremlo.uk` with the typed message prefilled as a fallback.

Offer cards open the same form in a `<dialog>` (mounted only while open) through `src/components/ContactDialog.tsx`, prefilled with the offer name and provider URL and posted with `source` set to `/report/<offer-id>`.
