# Agents

This project uses the Payload CMS skill at `.agents/skills/payload/`.
Start with `.agents/skills/payload/SKILL.md` for a quick reference, then see `.agents/skills/payload/reference/` for detailed docs.

## Editorial parity

- Keep the Obras and Entradas editing experience aligned: use the shared rich-text editor in `src/fields/contentEditor.ts` and offer equivalent editorial controls where applicable.
- Preserve existing content, media, URLs and collection-specific capabilities when changing either editor. Include frontend rendering and tests for new blocks.
- For changes to persisted fields, review and commit the Payload migration and generated types; never apply migrations to an unidentified environment.
