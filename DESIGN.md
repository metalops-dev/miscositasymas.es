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

<!-- impeccable:design-map -->

Name: Mis Cositas y Más
Colors: primary: berry oklch(48% 0.17 5); secondary: peach oklch(91% 0.055 12); neutral: paper oklch(98% 0.018 20); primary: thread oklch(49% 0.13 350); secondary: lilac oklch(88% 0.07 338) (+5 more in the sidecar)
Fonts: Geist Sans (display, body, label)
Spacing: shell-gutter 1rem, grid-gap 1.75rem 1.1rem
Radius: pill 999px, gallery 1rem, button 1.25rem 0.5rem 1.25rem 0.5rem
North Star: "The Handmade Notebook"
Don't:

- Don't substitute generic diffuse elevation for the hard offset shadows on controls and structural panels; reserve the existing soft shadows for layered photographs.
- Don't treat the token named `mint` as green: its implemented value is a pale pink.

Do:

- Do use the existing paper, ink and thread tokens when extending the public interface.
- Do preserve visible keyboard focus and reduced-motion behavior.
- Do let photographs of the work remain prominent in cards and galleries.

Map: src/app/(frontend)/globals.css
Map: src/app/(frontend)/personal-pages.css
Full: .impeccable/design-full.md (read a section when you need its detail)
