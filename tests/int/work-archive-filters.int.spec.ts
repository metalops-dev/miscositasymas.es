import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { WorkArchiveFilters } from '@/components/WorkArchiveFilters'

test('preserves the pattern-only filter when submitting a search', () => {
  const html = renderToStaticMarkup(
    createElement(WorkArchiveFilters, {
      categories: [],
      search: '',
      basePath: '/patrones-gratis',
      patternOnly: true,
      showPatternFilter: true,
    }),
  )
  const doc = new DOMParser().parseFromString(html, 'text/html')
  expect(doc.querySelector('form input[name="patron"]')?.getAttribute('value')).toBe('1')
})
