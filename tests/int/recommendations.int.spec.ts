import { describe, expect, it } from 'vitest'

import {
  filterRecommendations,
  isAmazonSearchUrl,
  recommendations,
  recommendationCta,
  recommendationUrl,
} from '@/utilities/recommendations'

describe('recommendations', () => {
  it('filters by search without requiring accents', () => {
    const result = filterRecommendations(recommendations, 'algodon', 'all', 'recommended')

    expect(result.map((item) => item.id)).toEqual(['algodon-amigurumi'])
  })

  it('filters by category and sorts by name', () => {
    const result = filterRecommendations(recommendations, '', 'Libros', 'name-asc')

    expect(result.every((item) => item.category === 'Libros')).toBe(true)
    expect(result.map((item) => item.title)).toEqual(
      [...result].map((item) => item.title).sort((a, b) => a.localeCompare(b, 'es')),
    )
  })

  it('appends the configured affiliate tag without changing the destination', () => {
    const url = recommendationUrl('https://www.amazon.es/s?k=hilo+algodon', 'mi-tag-21')

    expect(new URL(url).hostname).toBe('www.amazon.es')
    expect(new URL(url).searchParams.get('k')).toBe('hilo algodon')
    expect(new URL(url).searchParams.get('tag')).toBe('mi-tag-21')
  })

  it('labels direct Amazon products, search links and other merchants accurately', () => {
    expect(recommendationCta('https://www.amazon.es/dp/B0DUMMY0009?tag=mi-tag-21')).toBe(
      'Ver en Amazon',
    )
    expect(recommendationCta('https://www.amazon.es/gp/product/B0DUMMY0009')).toBe('Ver en Amazon')
    expect(recommendationCta('https://www.amazon.es/s?k=hilo+algodon')).toBe(
      'Ver opciones en Amazon',
    )
    expect(recommendationCta('https://www.etsy.com/es/listing/123')).toBe('Ver en etsy.com')
    expect(recommendationCta('not a url')).toBe('Ver recomendación')
    expect(isAmazonSearchUrl('https://www.amazon.es/s?k=hilo+algodon')).toBe(true)
    expect(isAmazonSearchUrl('https://www.amazon.es/dp/B0DUMMY0009')).toBe(false)
  })
})
