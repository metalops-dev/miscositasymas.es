export const siteConfig = {
  name: 'miscositasymas',
  displayName: 'Mis Cositas y Más',
  url: 'https://miscositasymas.es',
  locale: 'es_ES',
  language: 'es',
  description: 'Descubre las creaciones de Emar: amigurumis, crochet, ganchillo y manualidades hechas a mano.',
  homeTitle: 'Amigurumis, crochet y manualidades | miscositasymas',
  defaultOgImage: '/website-template-OG.webp',
} as const

export const canonicalURL = (path: string) => new URL(path, siteConfig.url).href

export const normalizeSeoTitle = (title: string) =>
  title.replace(/\s*\|\s*(?:Payload Website Template|Mis Cositas y Más|miscositasymas)\s*$/i, '').trim() || siteConfig.name
