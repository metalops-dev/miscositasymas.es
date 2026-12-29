export const siteConfig = {
  name: 'miscositasymas',
  displayName: 'Mis Cositas y Más',
  url: 'https://miscositasymas.es',
  locale: 'es_ES',
  language: 'es',
  description:
    'Un rinconcito de sueños entre ovillos y puntadas. Amigurumis, crochet y manualidades hechas con cariño para quienes nunca han dejado de soñar.',
  homeTitle: 'Mis Cositas y Más | Amigurumis, crochet y manualidades',
  defaultOgImage: '/website-template-OG.webp',
} as const

export const canonicalURL = (path: string) => new URL(path, siteConfig.url).href

export const normalizeSeoTitle = (title: string) =>
  title
    .replace(/\s*\|\s*(?:Payload Website Template|Mis Cositas y Más|miscositasymas)\s*$/i, '')
    .trim() || siteConfig.name
