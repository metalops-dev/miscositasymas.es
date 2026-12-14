import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'

const find = vi.fn()
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), notFound: vi.fn() }))

import HomePage from '@/app/(frontend)/page'
import WorksArchive from '@/app/(frontend)/portfolio/page'

const works = Array.from({ length: 4 }, (_, index) => ({
  id: index + 1,
  title: `Creación ${index + 1}`,
  slug: `creacion-${index + 1}`,
}))
const categories = [{ id: 1, title: 'Crochet', slug: 'crochet' }]
const documentFor = (html: string) => new DOMParser().parseFromString(html, 'text/html')

afterEach(() => find.mockReset())

test('homepage places the personal introduction between recent works and techniques', async () => {
  find.mockResolvedValueOnce({ docs: works }).mockResolvedValueOnce({ docs: categories })
  const doc = documentFor(renderToStaticMarkup(await HomePage()))
  const sections = [...doc.querySelectorAll('main > section')]
  expect(sections.map((section) => section.getAttribute('aria-labelledby'))).toEqual([
    'home-title',
    'latest-works',
    'home-about-title',
    'categories',
  ])
  expect(doc.querySelector('#home-about-title')?.textContent).toBe('¡Hola! Soy Emar')
  expect(doc.querySelector('.home-about a')?.getAttribute('href')).toBe('/sobre-mi')
  expect(doc.querySelector('.home-about img')?.getAttribute('src')).toBe(
    '/images/emar-crochet.webp',
  )
  expect(doc.querySelector('.home-works article h3')?.textContent).toBe('Creación 4')
  expect(doc.querySelector('.home-album article h2')?.textContent).toBe('Creación 1')
  expect(doc.querySelector('.home-categories a')?.getAttribute('href')).toBe(
    '/portfolio?categoria=crochet',
  )
})

test('filtered portfolio retains its title, category navigation and card heading hierarchy', async () => {
  find.mockResolvedValueOnce({ docs: categories }).mockResolvedValueOnce({
    docs: works.slice(0, 1),
    totalDocs: 1,
    totalPages: 1,
    hasNextPage: false,
  })
  const doc = documentFor(
    renderToStaticMarkup(
      await WorksArchive({
        searchParams: Promise.resolve({ categoria: 'crochet' }),
      }),
    ),
  )
  expect(doc.querySelector('h1')?.textContent).toBe('Portfolio de creaciones')
  expect(doc.querySelector('.archive__header')?.textContent).toContain('Categoría: Crochet')
  expect(
    doc.querySelector('nav[aria-label="Filtrar por categoría"] a[aria-current="page"]')
      ?.textContent,
  ).toBe('Crochet')
  expect(doc.querySelector('.work-grid article h2')?.textContent).toBe('Creación 1')
})
