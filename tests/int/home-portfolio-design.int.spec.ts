import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'

const find = vi.fn()
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), notFound: vi.fn() }))

import HomePage, { metadata } from '@/app/(frontend)/page'
import { Footer } from '@/Footer/Component'
import { canonicalURL, siteConfig } from '@/utilities/siteConfig'
import { websiteSchema } from '@/utilities/structuredData'
import WorksArchive from '@/app/(frontend)/portfolio/page'

const works = Array.from({ length: 4 }, (_, index) => ({
  id: index + 1,
  title: `Creación ${index + 1}`,
  slug: `creacion-${index + 1}`,
}))
const categories = [{ id: 1, title: 'Crochet', slug: 'crochet' }]
const documentFor = (html: string) => new DOMParser().parseFromString(html, 'text/html')

afterEach(() => find.mockReset())

test('homepage shows recent works followed by the personal introduction', async () => {
  find.mockResolvedValueOnce({ docs: works })
  const doc = documentFor(renderToStaticMarkup(await HomePage()))
  const sections = [...doc.querySelectorAll('main > section')]
  expect(sections.map((section) => section.getAttribute('aria-labelledby'))).toEqual([
    'home-title',
    'home-about-title',
  ])
  expect(doc.querySelector('#home-about-title')?.textContent).toBe('¡Hola! Soy Emar')
  expect(doc.querySelector('.home-about a')?.getAttribute('href')).toBe('/sobre-mi')
  expect(doc.querySelector('.home-about img')?.getAttribute('src')).toBe(
    '/images/emar-crochet-banner.webp',
  )
  expect(doc.querySelectorAll('.home-album article')).toHaveLength(3)
  expect(doc.querySelectorAll('.home-album__lead')).toHaveLength(1)
  expect(doc.querySelector('.home-album__lead h2')?.textContent).toBe('Creación 1')
  expect(doc.querySelector('.home-album article h2')?.textContent).toBe('Creación 1')
  expect(doc.querySelectorAll('.home-album .polaroid-card--featured')).toHaveLength(1)
  expect(doc.querySelectorAll('.home-album .polaroid-card--compact')).toHaveLength(2)
  expect(doc.querySelector('.home-categories')).toBeNull()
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
    doc.querySelector('nav[aria-label="Filtrar creaciones"] a[aria-current="page"]')?.textContent,
  ).toBe('Crochet')
  expect(doc.querySelector('.work-grid article h2')?.textContent).toBe('Creación 1')
  expect(doc.querySelector('.archive-hero .archive-hero__copy h1')?.textContent).toBe(
    'Portfolio de creaciones',
  )
  expect(doc.querySelector('.archive-hero .archive-hero__art')).toBeTruthy()
  expect(doc.querySelector('.archive-hero .decorative-sticker')).toBeTruthy()
  expect(doc.querySelector('.archive-results .portfolio-gallery')).toBeTruthy()
  expect(doc.querySelector('.portfolio-gallery .polaroid-card--standard')).toBeTruthy()
  expect(doc.querySelector('.portfolio-gallery .work-card__action')?.textContent).toBe(
    'Ver creación →',
  )
})

test('homepage expresses the playful brand in search and social previews and visible copy', async () => {
  find.mockResolvedValueOnce({ docs: works })
  const doc = documentFor(renderToStaticMarkup(await HomePage()))
  expect(doc.querySelector('.home-album__intro')?.textContent).toContain(siteConfig.description)
  expect(doc.querySelectorAll('h1')).toHaveLength(1)
  expect(metadata.title).toEqual({ absolute: siteConfig.homeTitle })
  expect(metadata.description).toBe(siteConfig.description)
  expect(metadata.openGraph).toMatchObject({
    title: siteConfig.homeTitle,
    description: siteConfig.description,
    siteName: 'miscositasymas',
    images: [{ url: canonicalURL(siteConfig.defaultOgImage) }],
  })
  expect(metadata.twitter).toMatchObject({
    title: siteConfig.homeTitle,
    description: siteConfig.description,
  })
  expect(websiteSchema).toMatchObject({
    name: 'miscositasymas',
    alternateName: 'Mis Cositas y Más',
    description: siteConfig.description,
  })
})

test('footer remains visible but its boilerplate is excluded from search snippets', async () => {
  const doc = documentFor(renderToStaticMarkup(await Footer()))
  expect(doc.querySelector('footer [data-nosnippet] a[href="/contacto"]')).toBeTruthy()
  expect(doc.querySelector('footer [data-nosnippet] a[aria-label="Instagram"]')).toBeTruthy()
})
