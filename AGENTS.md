# Agents

This project uses the Payload CMS skill at `.agents/skills/payload/`.
Start with `.agents/skills/payload/SKILL.md` for a quick reference, then see `.agents/skills/payload/reference/` for detailed docs.

## Editorial parity

- Keep the Obras and Entradas editing experience aligned: use the shared rich-text editor in `src/fields/contentEditor.ts` and offer equivalent editorial controls where applicable.
- Preserve existing content, media, URLs and collection-specific capabilities when changing either editor. Include frontend rendering and tests for new blocks.
- For changes to persisted fields, review and commit the Payload migration and generated types; never apply migrations to an unidentified environment.

## Page titles and typography

- Every page `<h1>` shares one display style: Geist Sans, weight 700, `font-size: clamp(2.75rem, 5vw, 4.5rem)`, `line-height: 1.02`, `letter-spacing: -0.055em`, `text-wrap: balance`. Page rules may only set `max-width` and margins; never add a per-page size clamp or a second heading face (Georgia, Nunito and other serif/sans display fonts are not used for headings).
- Handwriting (`font-family: cursive`) is reserved for short notes, cursive captions, post-it notes (usually in `--thread`) and the illustrated home-about card copy; never use it for page `<h1>` titles or paragraph-length body copy outside those note-like surfaces.
- Body copy uses the base Geist Sans; do not import extra webfonts in components (the old WorkPage Nunito import was removed for this reason).
- Before shipping a heading or header change, compare the computed `font-family` and `font-size` of every page `<h1>` at 390 / 768 / 1024 / 1440 / 1920: they must match across pages (44px up to 768, 51px at 1024, 72px at 1440) and never gain lines or shrink as the viewport widens.
