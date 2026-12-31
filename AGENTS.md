# Agents

This project uses the Payload CMS skill at `.agents/skills/payload/`.
Start with `.agents/skills/payload/SKILL.md` for a quick reference, then see `.agents/skills/payload/reference/` for detailed docs.

## Editorial parity

- Keep the Obras and Entradas editing experience aligned: use the shared rich-text editor in `src/fields/contentEditor.ts` and offer equivalent editorial controls where applicable.
- Preserve existing content, media, URLs and collection-specific capabilities when changing either editor. Include frontend rendering and tests for new blocks.
- For changes to persisted fields, review and commit the Payload migration and generated types; never apply migrations to an unidentified environment.

## Responsive type and breakpoints

- Display headings sit in columns capped by `.site-shell` (76rem) and its grid fractions. A `clamp()` max must fit the narrowest column it can render in: the title keeps the same line count at 1280px and 1920px. Rule of thumb: keep the display `clamp()` max at or below `4.5rem` inside a ~450px column (at 96px the shortest wrap of a title needs ~620px).
- A heading must never shrink or gain lines as the viewport grows: font size and line count stay non-decreasing from 390px to 1920px. If a mobile `@media` override renders larger than the base `clamp()` minimum (e.g. `.archive__header h1` at 480px vs 768px), raise the base minimum instead of lowering the phone size.
- Layout `@media` collapse breakpoints must match the row's real minimum width. The header stacks at `45rem`: wordmark plus six nav links need ~700px on one row, so the old `38rem` breakpoint broke every width from 609 to 699px.
- Before shipping a change to a hero, heading, grid or header, check the browser at 390 / 768 / 1024 / 1440 / 1920: no horizontal overflow, no heading that gains lines or shrinks as the viewport widens, and the primary CTA still above the fold at 1920x1080.
