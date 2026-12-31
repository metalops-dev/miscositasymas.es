import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'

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
  expect(html).toContain('Ver patrón')
  expect(html).toContain('Patrón gratuito')
  expect(html).toContain('Por Autora')
  expect(html).not.toContain('href="https://example.com/patron"')
  expect(html).toContain('manos al ovillo')
  expect(html).toContain('¿Qué tejemos hoy?')
  expect(html).toContain('Busca tu próximo proyecto...')
  expect(html).toContain('Solo con patrón disponible')
  expect(html).toContain('Sorpréndeme con un patrón')
  expect(html).not.toContain('javascript:')
  const doc = new DOMParser().parseFromString(html, 'text/html')
  expect(doc.querySelector('a a')).toBeNull()
  expect(doc.querySelector('.archive-hero .archive-hero__copy h1')?.textContent).toBe(
    'Patrones gratis',
  )
  expect(doc.querySelector('.archive-hero .archive-hero__art')).toBeTruthy()
  expect(doc.querySelector('.archive-results .archive-gallery')).toBeTruthy()
  expect(doc.querySelector('.polaroid-card--pattern')).toBeTruthy()
  expect(doc.querySelector('.patterns-card__action')?.getAttribute('href')).toBe('/oso')
  expect(doc.querySelector('.patterns-card__source')?.textContent).toBe('Por Autora')
  expect(html).toContain('href="/patrones-gratis"')
  expect(html).toContain('href="/patrones-gratis?pagina=3"')
  expect(
    (await generateMetadata({ searchParams: Promise.resolve({ pagina: '2' }) })).alternates
      .canonical,
  ).toBe('/patrones-gratis/?pagina=2')
})

test('links every card to the publication with Ver patrón even without external pattern URLs', async () => {
  find
    .mockResolvedValueOnce({ docs: [] })
    .mockResolvedValueOnce({ docs: [{ id: 44 }] })
    .mockResolvedValueOnce({
      docs: [{ id: 2, title: 'Conejo', slug: 'conejo', patternLinks: [] }],
      totalPages: 1,
      hasNextPage: false,
    })
  const html = renderToStaticMarkup(await PatternsPage({ searchParams: Promise.resolve({}) }))
  const doc = new DOMParser().parseFromString(html, 'text/html')
  expect(html).toContain('href="/conejo"')
  expect(doc.querySelector('.patterns-card__action')?.getAttribute('href')).toBe('/conejo')
  expect(html).toContain('Ver patrón')
  expect(html).not.toContain('Ver creación')
  expect(html).not.toContain('Patrón gratuito')
  expect(html).not.toContain('Ver patrón en')
})

test('shows an empty state and rejects invalid or out of range pages', async () => {
  find.mockResolvedValue({ docs: [], totalPages: 0, hasNextPage: false })
  expect(renderToStaticMarkup(await PatternsPage({ searchParams: Promise.resolve({}) }))).toContain(
    'Parece que este ovillo se nos ha escapado',
  )
  await expect(PatternsPage({ searchParams: Promise.resolve({ pagina: '0' }) })).rejects.toThrow(
    'not found',
  )
  await expect(PatternsPage({ searchParams: Promise.resolve({ pagina: '2' }) })).rejects.toThrow(
    'not found',
  )
})

test('offers an availability filter that keeps pattern links and filters metadata', async () => {
  find
    .mockResolvedValueOnce({ docs: [] })
    .mockResolvedValueOnce({ docs: [{ id: 44 }] })
    .mockResolvedValueOnce({
      docs: [{ id: 1, title: 'Oso', slug: 'oso', patternLinks: [] }],
      totalPages: 1,
      hasNextPage: false,
    })
  const html = renderToStaticMarkup(
    await PatternsPage({ searchParams: Promise.resolve({ patron: '1' }) }),
  )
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
  const doc = new DOMParser().parseFromString(html, 'text/html')
  expect(doc.querySelector('.archive__filters a[aria-current="true"]')?.textContent).toBe(
    'Solo con patrón disponible',
  )
  expect(html).toContain('Filtrando con patrón disponible')
  expect(await generateMetadata({ searchParams: Promise.resolve({ patron: '1' }) })).toMatchObject({
    robots: { index: false, follow: true },
    alternates: { canonical: '/patrones-gratis/' },
  })
})
