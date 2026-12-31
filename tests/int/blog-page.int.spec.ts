import { render, screen, cleanup } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

const find = vi.fn()
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('@/components/RSSBanner', () => ({ RSSBanner: () => null }))
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('not found')
  },
}))

import BlogPage from '@/app/(frontend)/blog/page'

const blogPage = (page?: string | string[]) => BlogPage({ searchParams: Promise.resolve({ page }) })

afterEach(() => {
  cleanup()
  find.mockReset()
})

test('offers the portfolio when there are no published posts', async () => {
  find.mockResolvedValue({ docs: [], totalPages: 1 })
  render(await blogPage())
  expect(screen.getByRole('link', { name: /Explorar el portfolio/ }).getAttribute('href')).toBe(
    '/portfolio',
  )
  expect(find).toHaveBeenCalledWith(
    expect.objectContaining({ where: { _status: { equals: 'published' } }, page: 1 }),
  )
  expect(document.querySelector('.blog-empty__illustration')?.getAttribute('src')).toBe(
    '/images/blog-empty-notebook.webp',
  )
  expect(screen.queryByRole('navigation', { name: 'Paginación del blog' })).toBeNull()
})

test('shows a post title and optional description', async () => {
  find.mockResolvedValue({
    docs: [
      {
        id: 1,
        title: 'Una tarde de ganchillo',
        slug: 'una-tarde',
        meta: { description: 'Una historia de ovillos.' },
      },
    ],
    totalPages: 1,
  })
  render(await blogPage())
  expect(screen.getByRole('link', { name: 'Una tarde de ganchillo' }).getAttribute('href')).toBe(
    '/posts/una-tarde',
  )
  expect(screen.getByText('Una historia de ovillos.')).toBeTruthy()
  expect(document.querySelector('.blog-empty')).toBeNull()
})

test('renders only populated image covers and requests them without exposing drafts', async () => {
  find.mockResolvedValue({
    docs: [
      {
        id: 1,
        title: 'Con imagen',
        slug: 'con-imagen',
        heroImage: {
          url: '/cover.jpg',
          alt: 'Ovillos',
          mimeType: 'image/jpeg',
          updatedAt: '2026-01-01',
        },
      },
      { id: 2, title: 'Sin imagen', slug: 'sin-imagen', heroImage: 42 },
      {
        id: 3,
        title: 'Sin archivo',
        slug: 'sin-archivo',
        heroImage: { alt: 'Falta archivo', mimeType: 'image/jpeg' },
      },
    ],
    totalPages: 1,
  })
  render(await blogPage())
  expect(screen.getByRole('img', { name: 'Ovillos' })).toBeTruthy()
  expect(screen.getAllByRole('img')).toHaveLength(1)
  expect(find).toHaveBeenCalledWith(
    expect.objectContaining({
      depth: 1,
      select: expect.objectContaining({ heroImage: true }),
      where: { _status: { equals: 'published' } },
    }),
  )
})

test('links to later published posts and back to the original blog path', async () => {
  find.mockResolvedValueOnce({
    docs: [{ id: 1, title: 'Primera', slug: 'primera' }],
    totalPages: 2,
  })
  render(await blogPage())
  expect(screen.getByRole('navigation', { name: 'Paginación del blog' })).toBeTruthy()
  expect(screen.getByText('Página 1 de 2').getAttribute('aria-current')).toBe('page')
  expect(screen.getByRole('link', { name: /Página siguiente/ }).getAttribute('href')).toBe(
    '/blog?page=2',
  )
  expect(screen.queryByRole('link', { name: /Página anterior/ })).toBeNull()
  cleanup()

  find.mockResolvedValueOnce({
    docs: [{ id: 31, title: 'Historia 31', slug: 'historia-31' }],
    totalPages: 2,
  })
  render(await blogPage('2'))
  expect(screen.getByRole('link', { name: 'Historia 31' }).getAttribute('href')).toBe(
    '/posts/historia-31',
  )
  expect(screen.getByRole('link', { name: /Página anterior/ }).getAttribute('href')).toBe('/blog')
  expect(screen.queryByRole('link', { name: /Página siguiente/ })).toBeNull()
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      page: 2,
      limit: 30,
      sort: '-publishedAt,-id',
      where: { _status: { equals: 'published' } },
    }),
  )
})

test.each(['0', '-1', '1.5', 'abc', '01', '9007199254740992', ['1', '2']])(
  'rejects invalid page %s without querying',
  async (page) => {
    await expect(blogPage(page)).rejects.toThrow('not found')
    expect(find).not.toHaveBeenCalled()
  },
)

test('rejects pages beyond the archive rather than showing the empty state', async () => {
  find.mockResolvedValue({ docs: [], totalPages: 2 })
  await expect(blogPage('3')).rejects.toThrow('not found')
})
