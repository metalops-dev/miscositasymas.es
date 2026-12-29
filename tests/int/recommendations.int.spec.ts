import { describe, expect, it } from 'vitest'

import {
  filterRecommendations,
  recommendations,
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
})
