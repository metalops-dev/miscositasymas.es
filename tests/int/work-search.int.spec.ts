import React from 'react'
import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'
import { NextRequest } from 'next/server'

const { find, cache } = vi.hoisted(() => ({ find: vi.fn(), cache: vi.fn((fn) => fn) }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/cache', () => ({ unstable_cache: cache }))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  notFound: () => {
    throw new Error('not found')
  },
}))
vi.mock('@/components/WorkCard', () => ({ WorkCard: () => null }))

import WorksArchive, { generateMetadata } from '@/app/(frontend)/portfolio/page'
import { GET } from '@/app/api/works-archive/route'
import { WorksInfiniteArchive } from '@/components/WorksInfiniteArchive'
import { WorkArchiveFilters } from '@/components/WorkArchiveFilters'
import {
  normalizeSearchText,
  normalizeWorkSearch,
  workMatchesSearch,
} from '@/utilities/workArchiveSearch'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  find.mockReset()
  cache.mockClear()
  vi.unstubAllGlobals()
})

test('search and category apply together and persist in links and the search form', async () => {
  find
    .mockResolvedValueOnce({ docs: [{ id: 4, title: 'Crochet', slug: 'crochet' }] })
    .mockResolvedValueOnce({ docs: [], totalDocs: 15, totalPages: 2, hasNextPage: true })
  const html = renderToStaticMarkup(
    await WorksArchive({
      searchParams: Promise.resolve({ categoria: 'crochet', q: '  Stitch  ' }),
    }),
  )
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      where: {
        and: [
          { _status: { equals: 'published' } },
          { categories: { equals: 4 } },
          { title: { like: 'Stitch' } },
        ],
      },
    }),
  )
  expect(html).toContain('name="q"')
  expect(html).toContain('value="Stitch"')
  expect(html).toContain('/portfolio?categoria=crochet&amp;q=Stitch&amp;pagina=2')
  expect(html).toContain('/portfolio?q=Stitch')
  const meta = await generateMetadata({ searchParams: Promise.resolve({ q: 'Stitch' }) })
  expect(meta).toMatchObject({ robots: { index: false, follow: true } })
})

test('search API applies the same filters without caching arbitrary queries', async () => {
  find
    .mockResolvedValueOnce({ docs: [{ id: 4 }] })
    .mockResolvedValueOnce({ docs: [], totalPages: 2, hasNextPage: false })
  const response = await GET(
    new NextRequest('http://localhost/api/works-archive?page=2&categoria=crochet&q=Stitch'),
  )
  expect(response.status).toBe(200)
  expect(response.headers.get('Cache-Control')).toBe('no-store')
  expect(cache).not.toHaveBeenCalled()
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      page: 2,
      where: {
        and: [
          { _status: { equals: 'published' } },
          { categories: { equals: 4 } },
          { title: { like: 'Stitch' } },
        ],
      },
    }),
  )
})

test('infinite scrolling carries the search query and category', async () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ docs: [], hasNextPage: false, nextPage: null }),
  })
  vi.stubGlobal('fetch', fetch)
  render(
    React.createElement(WorksInfiniteArchive, {
      category: 'crochet',
      search: 'oso azul',
      initialDocs: [],
      initialHasNextPage: true,
      initialNextPage: 2,
    }),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Ver más creaciones' }))
  await waitFor(() =>
    expect(fetch).toHaveBeenCalledWith('/api/works-archive?page=2&categoria=crochet&q=oso+azul', {
      cache: 'no-store',
    }),
  )
  expect(await screen.findByText(/Parece que este ovillo se nos ha escapado/)).toBeTruthy()
})

test('category links retain what the visitor has typed before submitting', () => {
  render(
    React.createElement(WorkArchiveFilters, {
      categories: [{ id: 4, slug: 'crochet', title: 'Crochet' }],
      search: '',
    }),
  )
  fireEvent.change(screen.getByRole('searchbox', { name: 'Busca una creación...' }), {
    target: { value: 'oso azul' },
  })
  expect(screen.getByRole('link', { name: 'Crochet' }).getAttribute('href')).toBe(
    '/portfolio?categoria=crochet&q=oso+azul',
  )
})

test('normalizes and bounds user input without splitting unicode characters', () => {
  expect(normalizeWorkSearch('  hola  ')).toBe('hola')
  expect(normalizeWorkSearch(' ')).toBe('')
  expect(Array.from(normalizeWorkSearch('🧶'.repeat(101)))).toHaveLength(100)
})

test('matches search accents, case and related titles without loading extra dependencies', () => {
  expect(normalizeSearchText('  BEBÉ  ')).toBe('bebe')
  const work = {
    title: '❤ Manta bebé Arca de Noe ❤',
    categories: [{ title: 'Crochet' }],
    tags: [{ title: 'Invierno' }],
  }
  expect(workMatchesSearch(work, 'bebe')).toBe(true)
  expect(workMatchesSearch(work, 'CROCHET')).toBe(true)
  expect(workMatchesSearch(work, 'invierno')).toBe(true)
  expect(workMatchesSearch(work, 'unicornio')).toBe(false)
})
