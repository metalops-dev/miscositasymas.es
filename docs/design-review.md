# Public page design review

Reviewed against the local site at desktop width, with the responsive implementation checked in code. This is a direction document for follow-up PRs, not a request to change the existing visual identity.

## Overall assessment

The site has a recognisable voice: paper textures, stitched borders, berry accents, handwritten notes and photography of handmade work. The archive and portfolio pages already feel like one family. The main inconsistency is at the edges of the experience: search and 404 use starter-page layouts, empty states are handled differently on each archive, and the growing header navigation is becoming crowded.

The best next move is to create a small shared page grammar rather than redesigning every route independently.

## Shared opportunities

1. **Standardise the page header.** Archive, blog and personal pages should share the same heading scale, intro width, bottom spacing and optional decorative accent.
2. **Give empty states the same care as populated views.** Patterns, blog, search and recommendations should each explain why the page is empty and offer one clear next action.
3. **Simplify the header navigation.** Six links wrap on smaller screens. Keep the primary destinations visible and consider consolidating secondary links, or add a deliberate mobile menu.
4. **Use one card language.** Work cards, blog notes, pattern rows and recommendation cards share colours but not spacing, image treatment or hover/focus behaviour.
5. **Make interactive states explicit.** Search, filters, sort controls and cards need consistent hover, focus-visible and disabled states.
6. **Keep decorative marks purposeful.** Hearts, flowers and handwritten notes work when they support a mood; avoid adding more symbols to every heading or control.

## Page-by-page recommendations

### Home (`/`)

**Working:** The hero introduces Emar and the craft practice quickly. The scrapbook gallery and portrait create a distinctive personal tone. The primary call to action is clear.

**Improve:**
- The page repeats recent-work content in “Creaciones recientes” and again in “Recién salido del ovillo”. Keep one strong showcase and use the space for a different story, such as a featured process, a pattern or a short behind-the-scenes update.
- Make the first showcase images larger and more intentional. The current layout can feel like several equally weighted cards rather than one opening composition.
- Tighten the vertical rhythm between the hero, gallery, about section and category links so the page has clearer peaks and pauses.

### Portfolio (`/portfolio/`)

**Working:** The card grid shows the work first, has a recognisable paper-and-stitch language, and the filters are visible without hiding the archive.

**Improve:**
- Add a clear visual summary of the current search/category filter and a one-click reset once filters are active.
- Reduce the prominence of the filter panel on mobile; the controls currently compete with the work grid.
- Give the cards a more consistent action cue on hover/focus, and make the image ratio intentionally consistent across entries.
- Ensure pagination and empty-search states use the same archive language rather than falling back to plain text.

### Patrones gratis (`/patrones-gratis/`)

**Working:** The list is scannable and the direct pattern links are useful. The page explains the value without overcomplicating it.

**Improve:**
- Some rows show an image while others show a blank coloured square. Provide a deliberate placeholder or use a consistent row without an image when no thumbnail exists.
- Clarify pattern availability at a glance: distinguish entries with a downloadable pattern from entries that only link to the creation.
- Align row typography and spacing with the portfolio cards so the two archive experiences feel related.
- Make the empty state explain what the visitor can browse next.

### Blog (`/blog/`)

**Working:** The paper-note treatment is the right editorial direction for the site. The archive has a calm reading rhythm and the RSS link is a thoughtful extra.

**Improve:**
- The no-posts state is too large relative to its message. Keep the warm wording but make the panel compact and give it a clear route back to the portfolio or patterns.
- Standardise the blog note with the work card: same image treatment, category/date hierarchy and link treatment.
- Make pagination clearer with a count or page position and stronger previous/next controls.

### Blog post (`/posts/[slug]/`)

**Working:** The long-form content pattern, sharing and related posts are structurally sound. The reading experience fits the editorial side of the site.

**Improve:**
- Increase separation between the hero, body content and interaction controls so the share/like row does not interrupt the reading flow.
- Style related posts as a quieter continuation rather than a second large grid.
- Give body links, blockquotes, lists and image captions a clear hierarchy consistent with the rest of the site.
- Add a clear end-of-article cue before related content.

### Creation detail (`/[slug]/`)

**Working:** The large hero image, photo album, paper story panel and related creations make this the strongest expression of the site’s identity.

**Improve:**
- Keep the action row secondary to the image and title. Sharing and liking currently compete with the creation metadata.
- Ensure pattern links and Instagram prompts have the same button hierarchy as the rest of the site.
- Make related cards a smaller, quieter set so the current creation remains the focus.

### About (`/sobre-mi/`)

**Working:** The heading, portrait card and handwritten sign-off are warm and memorable. The layout is well suited to a personal craft archive.

**Improve:**
- Keep the card content concise and ensure the primary link is visually distinct from decorative text.
- Check the vertical balance between the large heading and the card on short viewports.
- Use the same button and focus treatment as the contact page.

### Contact (`/contacto/`)

**Working:** The letter illustration and short copy feel personal rather than like a generic contact form.

**Improve:**
- If email or another contact route exists, offer it as a fallback alongside Instagram.
- Make the external-link cue explicit and ensure the handle is not the only secondary action.
- Align the card width and spacing with the About page.

### Search (`/search/`)

**Working:** Search exists and the page is excluded from indexing.

**Improve:**
- This is the most visibly unfinished surface: it uses starter Tailwind layout, a centred prose block and plain result text that do not match the rest of the site.
- Wrap the search field and results in the same `site-shell` and paper-card system used by the archive.
- Design the results state as a readable list/grid with clear result counts and a “clear search” action.
- Turn the empty result state into a helpful message with links to popular destinations: portfolio, patterns and blog.

### Recommendations (`/recomendaciones/`)

**Working:** The page has a clear purpose, useful filters and a visual rhythm that fits the craft archive. Admin-managed products now make the content maintainable.

**Improve:**
- The empty state says “No he encontrado nada con esa búsqueda” even when there are simply no products yet. Distinguish “no products published” from “no results for this filter”.
- Keep the catalogue header, filter controls and card spacing aligned with the portfolio archive.
- If an image is missing, make the category illustration feel intentional rather than like a placeholder.
- Consider preserving the active search/category in the URL so a filtered view can be shared.

### 404 (`not-found.tsx`)

**Working:** It gives the visitor a route home.

**Improve:**
- This page still uses default starter styling. Give it the same heading, paper panel and decorative language as the site.
- Use a friendly message that reflects the craft voice, with two clear actions: return home or browse the portfolio.
- Check the mobile spacing and ensure the primary action is immediately visible.

## Suggested order

1. Bring search, 404 and empty states into the existing visual system.
2. Consolidate the header navigation and mobile behaviour.
3. Standardise archive/card spacing and interactive states.
4. Simplify the home page by removing repeated recent-work content.
5. Refine long-form detail pages after the shared page grammar is in place.
