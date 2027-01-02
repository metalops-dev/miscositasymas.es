# Agents

This project uses the Payload CMS skill at `.agents/skills/payload/`.
Start with `.agents/skills/payload/SKILL.md` for a quick reference, then see `.agents/skills/payload/reference/` for detailed docs.

## Editorial parity

- Keep the Obras and Entradas editing experience aligned: use the shared rich-text editor in `src/fields/contentEditor.ts` and offer equivalent editorial controls where applicable.
- Preserve existing content, media, URLs and collection-specific capabilities when changing either editor. Include frontend rendering and tests for new blocks.
- For changes to persisted fields, review and commit the Payload migration and generated types; never apply migrations to an unidentified environment.

## Page titles and typography

- Scrapbook v4 typography uses self-hosted fonts in `public/fonts/` declared via `@font-face` in `globals.css` and preloaded in the frontend layout: Inter for body copy, Nunito 700–800 for functional headings and UI, Kalam 400 (`var(--font-hand)`) for softer handwritten accents. Do not add remote font requests.
- Every functional page `<h1>` shares one display style: Nunito 800, `font-size: clamp(1.875rem, 1.25rem + 2vw, 3.25rem)` (30px mobile, 40–52px desktop), `line-height: 1.08`, `letter-spacing: -0.02em`, `text-wrap: balance`. Page rules may only set `max-width` and margins; never add a per-page size clamp.
- The homepage hero `<h1>` is a documented exception: Kalam 400 handwritten at `clamp(2.25rem, 1.6rem + 2.8vw, 2.75rem)` on mobile (36–44px) and `clamp(3.5rem, 2rem + 3.6vw, 4.5rem)` on desktop (56–72px), `line-height: 1.08`.
- Handwriting (`var(--font-hand)` / Kalam 400) is reserved for the homepage hero, short notes, captions, post-it notes, the home-about banner copy and small personal accents; never use it for functional page `<h1>` titles or paragraph-length body copy outside those note-like surfaces.
- Body copy uses Inter with 16px minimum for prose.
- Before shipping a heading or header change, compare the computed `font-family` and `font-size` of every page `<h1>` at 390 / 768 / 1024 / 1440 / 1920: functional page titles must match across pages and only the homepage hero may differ by the documented exception.

## Archive page consistency

- `/portfolio` and `/patrones-gratis` are two views of the same archive template, and `/recomendaciones`, `/sobre-mi` and `/contacto` share the same `archive-hero` header structure (left title + `ScrapbookNote`, right illustration cluster) and hero-art sizing. Keep them structurally aligned: both use `main.archive ... site-shell` with the shared `archive-hero` header (title and `ScrapbookNote` stacked in the left copy column, one decorative art cluster on the right), the shared `.archive__filters` strip, the shared `.archive-results` wrapper, and the same `.archive-gallery` notebook board.
- The archive notebook is one shared visual system on both pages and matches the Recomendaciones notebook: cream paper, subtle ruled lines, stitched inset border, left spiral-ring binding via `spiral-ring.svg` (≥48rem), no per-page binding or cover variants. Keep card frames, washi tape, typography, spacing, loader, end marker and centered crosslink consistent; only functional differences belong to one page (pattern availability/source footer, extras filters, sparse centered cards on patterns, four-column portfolio density).
- When changing an archive hero, filter panel, notebook, card frame, empty state, loader or crosslink, change the shared classes in `src/app/(frontend)/globals.css` (scoped to `:is(.patterns-page, .portfolio-page)`) rather than adding page-specific duplicates. Verify both pages visually at 390 / 768 / 1024 / 1440 / 1920 before shipping.

## Responsive type and breakpoints

- Display headings sit in columns capped by `.site-shell` (76rem) and its grid fractions. A `clamp()` max must fit the narrowest column it can render in: the title keeps the same line count at 1280px and 1920px. Rule of thumb: keep the display `clamp()` max at or below `4.5rem` inside a ~450px column (at 96px the shortest wrap of a title needs ~620px).
- A heading must never shrink or gain lines as the viewport grows: font size and line count stay non-decreasing from 390px to 1920px. If a mobile `@media` override renders larger than the base `clamp()` minimum (e.g. `.archive__header h1` at 480px vs 768px), raise the base minimum instead of lowering the phone size.
- Layout `@media` collapse breakpoints must match the row's real minimum width. The current header switches to its compact menu toggle below `64rem`; keep that breakpoint aligned with the nav width so no intermediate viewport breaks.
- Before shipping a change to a hero, heading, grid or header, check the browser at 390 / 768 / 1024 / 1440 / 1920: no horizontal overflow, no heading that gains lines or shrinks as the viewport widens, and the primary CTA still above the fold at 1920x1080.

## Performance and memory

Measured context: production has ~361 works, 511 media and a shared VPS with ~40 containers; do not add per-request whole-table reads.

- Builds run in CI against a throwaway Postgres. Never add `revalidate`/static prerender to DB-backed routes; keep content pages `force-dynamic` and cache the data with `cachedQuery` (`src/utilities/dataCache.ts`, `unstable_cache` + tags, 300 s).
- Wrap expensive Payload reads in `cachedQuery` with a `works`/`posts`/`categories`/`tags`/`products` tag. New collections feeding cached reads need a `revalidateCollection` hook with the same tag.
- Bound every query; do not use `limit: 0` on growing collections (361 works). `pagination: false` makes Payload ignore `limit` — never use it on list or RSS queries.
- Media: keep only the `thumbnail` and `og` Payload image sizes.
- Keep draft autosave at 500 ms.
- E2E creates content at runtime: `DISABLE_DATA_CACHE=1` is set in CI and the Playwright web server. Unit tests mock `next/cache` in `vitest.setup.ts`.
- The runtime image is standalone (`node .next/standalone/server.js`) but still copies full `node_modules` for `payload migrate`; do not trim it without a separate migrate target.
- Re-check metrics when changing queries/caching: Telegraf container memory in Grafana, `pg_stat_database.xact_commit` per render.
