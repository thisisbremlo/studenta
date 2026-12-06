# studenta.bremlo.uk

A curated directory of student benefits — free, freemium, and discounted tools, services, and offers you can claim with your student status. Built with React, TypeScript, Vite, and Tailwind CSS. Available in English and German.

## Development

```bash
bun install          # or: npm ci
bun run dev          # or: npm run dev — start dev server
bun run build        # production build to dist/
bun run typecheck
```

## Routes

- `/` and `/de` — directory with URL-synced filters (`q`, `cat`, `pricing`, `region`, `verify`, `sort`)
- `/category/:id` and `/de/category/:id` — category landing pages (17 categories)
- `/packs` and `/packs/:id` — curated study packs
- `/checklist` — saved offers (local storage, shareable via `?saved=id,id`)
- `/legal-notice`, `/privacy-policy`, `/impressum`, `/datenschutz`

Filters are written to the address bar with `replaceState`, so a filtered view can be shared and the advertised `?q=` search action works. Paths without a file are served through the SPA fallback configured in `wrangler.toml`.

## Deployment (Cloudflare Workers static assets)

- **Build command:** `bun run build` (or `npm run build`)
- **Output directory:** `dist`
- `wrangler.toml` sets `not_found_handling = "single-page-application"`.
- `public/_headers` sets long-lived caching for hashed assets and provider icons.
- Provider icons are self-hosted in `public/offers/`, so the browser makes no third-party logo requests.

Connect the GitHub repository in Cloudflare and the site deploys on every push to `main`.

## Structure

- `src/data/benefits.ts` — all offers and categories
- `src/data/offerMeta.ts` — per-offer region, verification method and review date
- `src/data/editorial.ts` — category landing copy and study packs
- `src/i18n/` — locale context and German translations
- `src/lib/` — router, filters, checklist, offer helpers, SEO metadata
- `src/pages/` — home, category, packs, checklist and legal pages
- `src/pages/legal.tsx` — imprint and privacy policy (German legal requirements)
