---
name: Mis Cositas y Más
description: Amigurumis, crochet, manualidades y más.
colors:
  paper: 'oklch(98% 0.018 20)'
  ink: 'oklch(26% 0.055 350)'
  muted-ink: 'oklch(43% 0.055 350)'
  peach: 'oklch(91% 0.055 12)'
  lilac: 'oklch(88% 0.07 338)'
  mint: 'oklch(92% 0.045 350)'
  butter: 'oklch(96% 0.026 15)'
  berry: 'oklch(48% 0.17 5)'
  thread: 'oklch(49% 0.13 350)'
  line: 'oklch(80% 0.048 12)'
typography:
  display:
    fontFamily: 'Geist Sans, sans-serif'
    fontSize: 'clamp(2.75rem, 7vw, 6rem)'
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: '-0.055em'
  body:
    fontFamily: 'Geist Sans, sans-serif'
  label:
    fontFamily: 'Geist Sans, sans-serif'
    fontSize: '0.72rem'
    fontWeight: 700
    letterSpacing: '0.1em'
rounded:
  pill: '999px'
  gallery: '1rem'
  button: '1.25rem 0.5rem 1.25rem 0.5rem'
spacing:
  shell-gutter: '1rem'
  grid-gap: '1.75rem 1.1rem'
components:
  button-primary:
    backgroundColor: '{colors.berry}'
    textColor: 'white'
    rounded: '{rounded.button}'
    padding: '0 1.2rem'
---

# Design System: Mis Cositas y Más

## Overview

**Creative North Star: "The Handmade Notebook"**

A warm, playful craft notebook with the charm of a personal sewing basket. The nearly white blush canvas and tiny dots keep the page airy; deep plum lettering gives it a confident, contemporary voice. Berry-colored stitches, hearts and an illustrated crochet companion add a human, handmade touch.

The feeling is cheerful rather than precious: generously sized headings and open space make the content easy to scan, while irregular corners and small, hard offset shadows give controls a tactile, cut-paper quality.

**Key Characteristics:**

- Blush paper, berry ink and rose thread.
- Bold, tightly spaced headings and understated uppercase labels.
- Dashed stitching, asymmetric corners and offset shadows.
- Artwork and photography remain central to the archive.

The observations below describe the current working tree. `src/app/(frontend)/globals.css` and `src/app/(frontend)/personal-pages.css` are the implementation authorities for the public interface.

## Colors

### Primary

- **Berry ink** (`berry`) supplies prominent accents, decorations and button shadows.
- **Rose thread** (`thread`) colors stitching, dashed outlines and subtle card shadows.

### Secondary

- **Soft peach** (`peach`), **lilac yarn** (`lilac`), **soft pink** (`mint`, despite its name) and **warm paper** (`butter`) alternate across illustrations, cards and controls.

### Neutral

- **Blush paper** (`paper`) forms the page background.
- **Dark plum ink** (`ink`) carries main text and outlines; **muted ink** (`muted-ink`) supports secondary text.
- **Stitch line** (`line`) separates structural areas.

## Typography

Geist Sans is the public site's body and main display family, with a sans-serif fallback. Large headings are bold, tightly tracked and compact; the shared display style has a 12ch maximum width, with page-specific overrides. Section headings use `clamp(1.8rem, 4vw, 3rem)` and `-0.06em` tracking. Personal-page headings and card titles use Georgia; cursive notes and signoffs add a handwritten accent. Eyebrows use bold uppercase labels; body introductions use `1.12rem` with `1.6` line-height where the corresponding selectors apply. Geist Mono is loaded but is not established as a signature public-facing role.

## Layout

The main shell is `min(100% - 2rem, 76rem)` and centered. Work cards form two columns by default, one at `24rem` and below, three from `48rem`, and four from `64rem`. The homepage album pairs copy with a taped-photo gallery, switching to one column at `48rem` and below; at `30rem` and below its first photo spans the gallery width. Work galleries use two columns with a full-width first image, switching to one at `30rem` and below. Navigation wraps and stacks beneath the wordmark at `38rem` and below. Personal cards also stack at `48rem` and below.

## Elevation & Depth

Most surfaces are flat. Small, hard offset shadows add tactile accents: the primary link uses `4px 4px 0 var(--line)`, reducing to `2px 2px` on hover; work images use a translucent thread-colored offset. Buttons move toward the shadow on hover. Taped album photos and the personal portrait instead use a soft shadow for a layered-paper effect.

## Shapes

Buttons and image cards use asymmetric rounded corners; alternate work cards have gently rounded top corners that preserve more of each photograph. Tags are pill-shaped with dashed thread-colored outlines. Stitch-like dashed dividers, a dotted background, circular marks and small heart motifs recur across the site.

## Components

### Buttons

The primary link has a berry fill and border, white text, asymmetric corners, bold text and a line-colored offset shadow. Hover translates it by `2px` and reduces the shadow. The random-work button uses a warm-paper fill and the same tactile treatment, with a wait cursor and reduced opacity while disabled.

### Cards

Work cards use square, cropped image areas with alternating pastel fills and corner silhouettes. Image links enlarge the photo to `1.03` on hover. Titles and uppercase metadata sit beneath the image; cards include a small circular stitch mark.

### Tags and filters

Category links and work tags use dashed outlines and pill shapes. The selected archive filter uses dark ink fill and paper-colored text; filter links lift and rotate slightly on hover.

### Navigation

The header uses a solid line-colored bottom border, a peach-tinted background, a compact wordmark and wrapping text links. Links and buttons receive a `2px` ink outline with `4px` offset on keyboard focus; primary links in personal cards use a `3px` berry outline. The footer uses a solid top border.

### Notebook and personal pages

The homepage album and archive grid evoke lined notebook paper with taped photographs and floral accents; album photographs are also rotated. Blog entries use open editorial rows, serif story titles, optional uncropped cover images and stitched dividers; post pages carry that typography into a quiet reading column. Work stories use dashed, rounded lined-paper panels. About and contact pages use butter-colored personal cards with an inset dashed border, peach offset shadow, floral details and respectively a taped portrait or a rotated letter. Their labels and pill tags retain the site's thread-and-paper palette.

### Empty archive state

When no recent works are available, the homepage displays a wide warm-paper panel with a dashed outline, asymmetric rounded corners, a berry smile and centered explanatory text. The archive itself displays its end-of-list message when no works are present; the category filter and random-work control remain visible.

### RSS banner

The archive's RSS invitation sits between dashed peach rules, with a berry icon and link and muted explanatory text. At narrow widths it wraps, keeping the link beneath the copy.

### Motion

Hover transitions are short (`140–180ms` for primary links and images); the archive has an entrance animation. The global reduced-motion media query disables animations and minimizes transition durations.

## Do's and Don'ts

### Do:

- **Do** use the existing paper, ink and thread tokens when extending the public interface.
- **Do** preserve visible keyboard focus and reduced-motion behavior.
- **Do** let photographs of the work remain prominent in cards and galleries.

### Don't:

- **Don't** substitute generic diffuse elevation for the hard offset shadows on controls and structural panels; reserve the existing soft shadows for layered photographs.
- **Don't** treat the token named `mint` as green: its implemented value is a pale pink.
