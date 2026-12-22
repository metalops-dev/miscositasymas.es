import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'

const find = vi.fn()
vi.mock('payload', () => ({
  getPayload: async () => ({ find }),
  slugField: () => ({ name: 'slug', type: 'text' }),
}))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), notFound: vi.fn() }))

import WorksArchive, { generateMetadata } from '@/app/(frontend)/portfolio/page'
import { Categories } from '@/collections/Categories'

const categories = [
  { id: 1, title: 'Visible', slug: 'visible', showInPortfolioFilter: true },
  { id: 2, title: 'Oculta', slug: 'oculta', showInPortfolioFilter: false },
]
const emptyWorks = { docs: [], totalDocs: 0, totalPages: 1, hasNextPage: false }

afterEach(() => find.mockReset())

test('offers editors a visible-by-default checkbox', () => {
  const field = Categories.fields.find(
    (item) => 'name' in item && item.name === 'showInPortfolioFilter',
  )
  expect(field).toMatchObject({ type: 'checkbox', defaultValue: true })
})

test('hides only the selected filter button, without breaking its direct link', async () => {
  find.mockResolvedValueOnce({ docs: categories }).mockResolvedValueOnce(emptyWorks)
  const html = renderToStaticMarkup(
    await WorksArchive({ searchParams: Promise.resolve({ categoria: 'oculta' }) }),
  )
  const document = new DOMParser().parseFromString(html, 'text/html')
  const links = [...document.querySelectorAll('nav[aria-label="Filtrar por categoría"] a')].map(
    (link) => link.textContent,
  )
  expect(links).toEqual(['Todo', 'Visible'])
  expect(document.querySelector('.archive__header')?.textContent).toContain('Categoría: Oculta')
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      collection: 'works',
      where: { and: [{ _status: { equals: 'published' } }, { categories: { equals: 2 } }] },
    }),
  )
  find.mockResolvedValueOnce({ docs: [categories[1]] })
  const meta = await generateMetadata({ searchParams: Promise.resolve({ categoria: 'oculta' }) })
  expect(meta.alternates.canonical).toBe('/portfolio/?categoria=oculta')
})

test('keeps direct category links working beyond the first 100 categories', async () => {
  find
    .mockResolvedValueOnce({ docs: [categories[0]] })
    .mockResolvedValueOnce({ docs: [categories[1]] })
    .mockResolvedValueOnce(emptyWorks)
  const html = renderToStaticMarkup(
    await WorksArchive({ searchParams: Promise.resolve({ categoria: 'oculta' }) }),
  )
  expect(html).toContain('Categoría: Oculta')
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      collection: 'works',
      where: { and: [{ _status: { equals: 'published' } }, { categories: { equals: 2 } }] },
    }),
  )
})
