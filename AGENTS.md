# Agents

This project uses the Payload CMS skill at `.agents/skills/payload/`.
Start with `.agents/skills/payload/SKILL.md` for a quick reference, then see `.agents/skills/payload/reference/` for detailed docs.

## Token efficiency

- Work directly by default; use subagents only when necessary, with focused, non-overlapping tasks.
- Keep investigation focused, avoid repeating work, and report blockers promptly rather than launching parallel or redundant searches.
- When the user mentions a limited token budget, keep updates concise and prioritize the smallest complete, verified change.

## Editorial parity

- Keep the Obras and Entradas editing experience aligned: use the shared rich-text editor in `src/fields/contentEditor.ts` and offer equivalent editorial controls where applicable.
- Preserve existing content, media, URLs and collection-specific capabilities when changing either editor. Include frontend rendering and tests for new blocks.
- For changes to persisted fields, review and commit the Payload migration and generated types; never apply migrations to an unidentified environment.
