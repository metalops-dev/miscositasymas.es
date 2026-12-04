---
name: Mis Cositas y Más
description: Amigurumis, crochet, manualidades y más.
colors:
  paper: 'oklch(98.5% 0.014 8)'
  ink: 'oklch(27% 0.048 348)'
  muted-ink: 'oklch(49% 0.045 348)'
  peach: 'oklch(88% 0.085 18)'
  lilac: 'oklch(88% 0.07 338)'
  mint: 'oklch(92% 0.045 350)'
  butter: 'oklch(96% 0.026 15)'
  berry: 'oklch(58% 0.18 8)'
  thread: 'oklch(56% 0.15 350)'
  line: 'oklch(80% 0.048 12)'
typography:
  display:
    fontFamily: 'Geist Sans, sans-serif'
    fontSize: 'clamp(3rem, 9vw, 7.4rem)'
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: '-0.08em'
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
  grid-gap: '1.8rem'
components:
  button-primary:
    backgroundColor: '{colors.peach}'
    textColor: '{colors.ink}'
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

The observations below combine the current working tree with the locally running Docker site; `src/app/(frontend)/globals.css` is the implementation authority.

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

Geist Sans is the public site's body and display family, with a sans-serif fallback. Large headings are bold, tightly tracked and compact; the shared display style has a 12ch maximum width. Section headings use `clamp(1.8rem, 4vw, 3rem)` and `-0.06em` tracking. Eyebrows use bold uppercase labels; body introductions use `1.12rem` with `1.6` line-height where the corresponding selectors apply. Geist Mono is loaded but is not established as a signature public-facing role.

## Layout

The main shell is `min(100% - 2rem, 76rem)` and centered. Work cards form two columns by default, three from `48rem`, and four from `64rem`; the middle breakpoint staggers selected cards vertically. The homepage intro pairs copy and illustration, switching to one column at `30rem` and below. Work galleries use two columns with a full-width first image, switching to one at the same narrow breakpoint. Navigation wraps and stacks beneath the wordmark on narrow screens.

## Elevation & Depth

Most surfaces are flat. Small, hard offset shadows add tactile accents: the primary link uses `4px 4px 0 var(--berry)`, reducing to `2px 2px` on hover; work images use a translucent thread-colored offset. Buttons move toward the shadow on hover.

## Shapes

Buttons and image cards use asymmetric rounded corners; alternate work cards have gently rounded top corners that preserve more of each photograph. Tags are pill-shaped with dashed thread-colored outlines. Stitch-like dashed dividers, a dotted background, circular marks and small heart motifs recur across the site.

## Components

### Buttons

The primary link has a peach fill, dark outline, asymmetric corners, bold text and a berry offset shadow. Hover translates it by `2px` and reduces the shadow. The random-work button uses a warm-paper fill and the same tactile treatment, with a wait cursor and reduced opacity while disabled.

### Cards

Work cards use square, cropped image areas with alternating pastel fills and corner silhouettes. Image links enlarge the photo to `1.03` on hover. Titles and uppercase metadata sit beneath the image; cards include a small circular stitch mark.

### Tags and filters

Category links and work tags use dashed outlines and pill shapes. The selected archive filter uses dark ink fill and paper-colored text; filter links lift and rotate slightly on hover.

### Navigation

The header uses a dashed bottom border, a compact wordmark and wrapping text links. Links receive a `2px` ink outline with `4px` offset on keyboard focus. The footer uses a solid top border.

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

- **Don't** substitute generic diffuse elevation for the existing hard offset shadows.
- **Don't** treat the token named `mint` as green: its implemented value is a pale pink.
