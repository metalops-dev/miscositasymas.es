export type RecommendationSort = 'recommended' | 'name-asc' | 'name-desc'

export type Recommendation = {
  id: string
  title: string
  description: string
  category: string
  url: string
}

export const recommendations: Recommendation[] = [
  {
    id: 'algodon-amigurumi',
    title: 'Hilos de algodón para amigurumi',
    description:
      'Hilos suaves y con buen cuerpo para que tus muñecos mantengan la forma y los detalles se vean nítidos.',
    category: 'Materiales',
    url: 'https://www.amazon.es/s?k=hilo+algodon+amigurumi',
  },
  {
    id: 'ganchillos-ergonomicos',
    title: 'Set de ganchillos ergonómicos',
    description:
      'Mangos cómodos para sesiones largas de crochet y una selección de medidas para casi cualquier proyecto.',
    category: 'Herramientas',
    url: 'https://www.amazon.es/s?k=ganchillos+ergonomicos+crochet',
  },
  {
    id: 'libro-patrones-amigurumi',
    title: 'Libros de patrones de amigurumi',
    description:
      'Ideas paso a paso para encontrar tu próximo proyecto, desde animalitos sencillos hasta personajes con más detalle.',
    category: 'Libros',
    url: 'https://www.amazon.es/s?k=libro+patrones+amigurumi',
  },
  {
    id: 'relleno-fibra',
    title: 'Relleno de fibra para peluches',
    description:
      'Fibra blanca y esponjosa para rellenar amigurumis de forma uniforme y conseguir un acabado blandito.',
    category: 'Materiales',
    url: 'https://www.amazon.es/s?k=relleno+fibra+amigurumi',
  },
  {
    id: 'tijeras-precision',
    title: 'Tijeras de precisión para manualidades',
    description:
      'Una punta fina y un corte limpio ayudan a rematar hilos, fieltrar y preparar piezas pequeñas con más facilidad.',
    category: 'Herramientas',
    url: 'https://www.amazon.es/s?k=tijeras+precision+manualidades',
  },
  {
    id: 'marcadores-puntos',
    title: 'Marcadores de puntos para crochet',
    description:
      'Pequeños aliados para contar vueltas sin perderte y mantener el ritmo en labores circulares.',
    category: 'Accesorios',
    url: 'https://www.amazon.es/s?k=marcadores+puntos+crochet',
  },
  {
    id: 'ojos-seguridad',
    title: 'Ojos de seguridad para amigurumi',
    description:
      'Ojos de plástico con cierre seguro para dar personalidad a tus creaciones y evitar piezas sueltas.',
    category: 'Materiales',
    url: 'https://www.amazon.es/s?k=ojos+seguridad+amigurumi',
  },
  {
    id: 'agujas-fieltrar',
    title: 'Agujas para fieltrar lana',
    description:
      'Un set para añadir detalles, mezclar colores y suavizar acabados en tus proyectos de fieltro.',
    category: 'Herramientas',
    url: 'https://www.amazon.es/s?k=agujas+fieltrar+lanas',
  },
  {
    id: 'lana-suave',
    title: 'Lana acrílica suave para proyectos grandes',
    description:
      'Hebra ligera y fácil de trabajar para mantas, cojines y piezas que piden volumen sin pesar.',
    category: 'Materiales',
    url: 'https://www.amazon.es/s?k=lana+acrilica+suave+manualidades',
  },
  {
    id: 'caja-organizadora',
    title: 'Caja organizadora para ovillos e hilos',
    description:
      'Un sitio para cada madeja y accesorio: la labor se disfruta más cuando todo está a mano.',
    category: 'Accesorios',
    url: 'https://www.amazon.es/s?k=caja+organizadora+ovillos+hilos',
  },
  {
    id: 'cuentas-madera',
    title: 'Cuentas de madera para decorar creaciones',
    description:
      'Detalles naturales para etiquetas, llaveros y accesorios que añaden un toque artesanal.',
    category: 'Materiales',
    url: 'https://www.amazon.es/s?k=cuentas+madera+manualidades',
  },
  {
    id: 'revistas-labor',
    title: 'Revistas y guías de crochet',
    description:
      'Técnicas explicadas con calma, puntadas nuevas y proyectos para seguir aprendiendo con agujas.',
    category: 'Libros',
    url: 'https://www.amazon.es/s?k=revistas+guia+crochet',
  },
]

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
    .trim()

export function filterRecommendations<T extends Recommendation>(
  items: T[],
  query: string,
  category: string | 'all',
  sort: RecommendationSort,
): T[] {
  const term = normalize(query)
  const filtered = items.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category
    const haystack = normalize(`${item.title} ${item.description} ${item.category}`)
    return matchesCategory && (!term || haystack.includes(term))
  })

  if (sort === 'name-asc') return [...filtered].sort((a, b) => a.title.localeCompare(b.title, 'es'))
  if (sort === 'name-desc')
    return [...filtered].sort((a, b) => b.title.localeCompare(a.title, 'es'))
  return filtered
}

export function recommendationUrl(url: string, affiliateTag?: string) {
  if (!affiliateTag) return url
  const tagged = new URL(url)
  tagged.searchParams.set('tag', affiliateTag)
  return tagged.toString()
}

const AMAZON_HOST = /^(?:www\.|smile\.)?amazon\.[a-z.]+$/i
const AMAZON_PRODUCT_PATH = /\/(?:dp|gp\/product|gp\/aw\/d)\/[^/]+/i

export function isAmazonSearchUrl(url: string) {
  try {
    const parsed = new URL(url)
    return (
      AMAZON_HOST.test(parsed.hostname) &&
      (parsed.pathname.startsWith('/s') ||
        parsed.searchParams.has('k') ||
        parsed.searchParams.has('field-keywords'))
    )
  } catch {
    return false
  }
}

export function recommendationCta(url: string) {
  try {
    const parsed = new URL(url)
    if (AMAZON_HOST.test(parsed.hostname)) {
      if (!isAmazonSearchUrl(url) && AMAZON_PRODUCT_PATH.test(parsed.pathname)) {
        return 'Ver en Amazon'
      }
      return 'Ver opciones en Amazon'
    }
    return `Ver en ${parsed.hostname.replace(/^www\./i, '')}`
  } catch {
    return 'Ver recomendación'
  }
}
