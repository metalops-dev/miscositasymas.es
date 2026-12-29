import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { NextRequest } from 'next/server'

const find = vi.fn()
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  notFound: () => {
    throw new Error('not found')
  },
}))

import PatternsPage, { generateMetadata } from '@/app/(frontend)/patrones-gratis/page'
import { GET } from '@/app/api/patterns-archive/route'
import { PatternsInfiniteArchive } from '@/components/PatternsInfiniteArchive'

const crochet = { id: 4, title: 'Crochet', slug: 'crochet' }
const work = {
  id: 1,
  title: 'Oso',
  slug: 'oso',
  publishedAt: '2025-01-01',
  patternLinks: [{ url: 'https://example.com/patron', source: 'Autora' }],
}

afterEach(() => {
  cleanup()
  find.mockReset()
  vi.unstubAllGlobals()
})

test('combines the published pattern eligibility with name and category filters', async () => {
  find
    .mockResolvedValueOnce({ docs: [crochet] })
    .mockResolvedValueOnce({ docs: [crochet] })
    .mockResolvedValueOnce({ docs: [{ id: 44 }] })
    .mockResolvedValueOnce({ docs: [work], totalPages: 3, hasNextPage: true })
  const html = renderToStaticMarkup(
    await PatternsPage({
      searchParams: Promise.resolve({ categoria: 'crochet', q: ' Oso ', pagina: '2' }),
    }),
  )
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      collection: 'works',
      page: 2,
      where: {
        and: [
          { _status: { equals: 'published' } },
          { or: [{ 'patternLinks.url': { exists: true } }, { tags: { equals: 44 } }] },
          { categories: { equals: 4 } },
          { title: { like: 'Oso' } },
        ],
      },
    }),
  )
  expect(html).toContain('work-grid')
  expect(html).toContain('Ver patrón ↗')
  expect(html).toContain('/patrones-gratis?categoria=crochet&amp;q=Oso&amp;pagina=3')
  expect(html).toContain('action="/patrones-gratis"')
  expect(await generateMetadata({ searchParams: Promise.resolve({ q: 'oso' }) })).toMatchObject({
    robots: { index: false, follow: true },
  })
})

test('API applies the same filters to subsequent pages and handles unknown categories', async () => {
  find
    .mockResolvedValueOnce({ docs: [crochet] })
    .mockResolvedValueOnce({ docs: [] })
    .mockResolvedValueOnce({ docs: [work], totalPages: 2, hasNextPage: false })
  const response = await GET(
    new NextRequest('http://localhost/api/patterns-archive?page=2&categoria=crochet&q=Oso'),
  )
  expect(response.status).toBe(200)
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      page: 2,
      where: {
        and: [
          { _status: { equals: 'published' } },
          { or: [{ 'patternLinks.url': { exists: true } }] },
          { categories: { equals: 4 } },
          { title: { like: 'Oso' } },
        ],
      },
    }),
  )
  find.mockResolvedValueOnce({ docs: [] })
  expect(
    (await GET(new NextRequest('http://localhost/api/patterns-archive?categoria=missing'))).status,
  ).toBe(404)
})

test('infinite loading carries filters and renders links to patterns', async () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const fetcher = vi
    .fn()
    .mockResolvedValue({ ok: true, json: async () => ({ docs: [work], nextPage: null }) })
  vi.stubGlobal('fetch', fetcher)
  render(
    React.createElement(PatternsInfiniteArchive, {
      initialDocs: [],
      initialNextPage: 2,
      category: 'crochet',
      search: 'oso azul',
    }),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Ver más patrones' }))
  await waitFor(() =>
    expect(fetcher).toHaveBeenCalledWith(
      '/api/patterns-archive?page=2&categoria=crochet&q=oso+azul',
      { cache: 'no-store' },
    ),
  )
  expect(await screen.findByRole('link', { name: 'Ver patrón ↗' })).toBeTruthy()
})

test('API forwards the availability filter to the pattern query', async () => {
  find
    .mockResolvedValueOnce({ docs: [{ id: 44 }] })
    .mockResolvedValueOnce({ docs: [work], totalPages: 1, hasNextPage: false })
  const response = await GET(
    new NextRequest('http://localhost/api/patterns-archive?page=1&patron=1'),
  )
  expect(response.status).toBe(200)
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      where: {
        and: [
          { _status: { equals: 'published' } },
          { or: [{ 'patternLinks.url': { exists: true } }, { tags: { equals: 44 } }] },
          { 'patternLinks.url': { exists: true } },
        ],
      },
    }),
  )
})
