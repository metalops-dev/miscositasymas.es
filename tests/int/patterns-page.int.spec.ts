import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'

const find = vi.fn()
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('not found')
  },
}))

import PatternsPage, { generateMetadata } from '@/app/(frontend)/patrones-gratis/page'

afterEach(() => find.mockReset())

test('queries published works with pattern links and renders paginated cards', async () => {
  find
    .mockResolvedValueOnce({ docs: [] })
    .mockResolvedValueOnce({ docs: [{ id: 44 }] })
    .mockResolvedValueOnce({
      docs: [
        {
          id: 1,
          title: 'Oso',
          slug: 'oso',
          patternLinks: [
            { url: 'https://example.com/patron', source: 'Autora', description: 'En español' },
            { url: 'javascript:alert(1)', source: 'Inseguro' },
          ],
        },
      ],
      totalPages: 3,
      hasNextPage: true,
    })
  const html = renderToStaticMarkup(
    await PatternsPage({ searchParams: Promise.resolve({ pagina: '2' }) }),
  )
  expect(find).toHaveBeenCalledWith(
    expect.objectContaining({
      collection: 'works',
      page: 2,
      where: {
        and: [
          { _status: { equals: 'published' } },
          { or: [{ 'patternLinks.url': { exists: true } }, { tags: { equals: 44 } }] },
        ],
      },
    }),
  )
  expect(html).toContain('href="/oso"')
  expect(html).toContain('href="https://example.com/patron"')
  expect(html).toContain('Ver patrón en Autora')
  expect(html).toContain('En español')
  expect(html).toContain('cuando esté disponible')
  expect(html).not.toContain('javascript:')
  const doc = new DOMParser().parseFromString(html, 'text/html')
  expect(doc.querySelector('a a')).toBeNull()
  expect(html).toContain('href="/patrones-gratis"')
  expect(html).toContain('href="/patrones-gratis?pagina=3"')
  expect(
    (await generateMetadata({ searchParams: Promise.resolve({ pagina: '2' }) })).alternates
      .canonical,
  ).toBe('/patrones-gratis/?pagina=2')
})

test('offers a work link when a tagged creation has no external pattern URL', async () => {
  find
    .mockResolvedValueOnce({ docs: [] })
    .mockResolvedValueOnce({ docs: [{ id: 44 }] })
    .mockResolvedValueOnce({
      docs: [{ id: 2, title: 'Conejo', slug: 'conejo', patternLinks: [] }],
      totalPages: 1,
      hasNextPage: false,
    })
  const html = renderToStaticMarkup(await PatternsPage({ searchParams: Promise.resolve({}) }))
  expect(html).toContain('href="/conejo"')
  expect(html).toContain('Ver creación')
  expect(html).not.toContain('Ver patrón en')
})

test('shows an empty state and rejects invalid or out of range pages', async () => {
  find.mockResolvedValue({ docs: [], totalPages: 0, hasNextPage: false })
  expect(renderToStaticMarkup(await PatternsPage({ searchParams: Promise.resolve({}) }))).toContain(
    'Todavía no hay patrones disponibles',
  )
  await expect(PatternsPage({ searchParams: Promise.resolve({ pagina: '0' }) })).rejects.toThrow(
    'not found',
  )
  await expect(PatternsPage({ searchParams: Promise.resolve({ pagina: '2' }) })).rejects.toThrow(
    'not found',
  )
})
