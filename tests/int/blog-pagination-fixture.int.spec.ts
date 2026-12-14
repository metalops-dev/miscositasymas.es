import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

const posts = [
  ...Array.from({ length: 31 }, (_, index) => ({
    id: 31 - index,
    title: `Historia ${31 - index}`,
    slug: `historia-${31 - index}`,
    _status: 'published',
  })),
  { id: 32, title: 'Historia borrador', slug: 'borrador', _status: 'draft' },
]
const find = vi.fn(
  async ({
    page,
    limit,
    where,
  }: {
    page: number
    limit: number
    where: { _status: { equals: string } }
  }) => {
    const published = posts.filter((post) => post._status === where._status.equals)
    return {
      docs: published.slice((page - 1) * limit, page * limit),
      totalPages: Math.ceil(published.length / limit),
    }
  },
)
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('@/components/RSSBanner', () => ({ RSSBanner: () => null }))

import BlogPage from '@/app/(frontend)/blog/page'

afterEach(() => {
  cleanup()
  find.mockClear()
})

test('paginates 31 published posts without including a draft', async () => {
  render(await BlogPage({ searchParams: Promise.resolve({}) }))
  expect(screen.getAllByRole('article')).toHaveLength(30)
  expect(screen.getByRole('link', { name: /Página siguiente/ }).getAttribute('href')).toBe(
    '/blog?page=2',
  )
  expect(screen.queryByText('Historia borrador')).toBeNull()
  expect(screen.queryByRole('link', { name: 'Historia 1' })).toBeNull()
  cleanup()

  render(await BlogPage({ searchParams: Promise.resolve({ page: '2' }) }))
  expect(screen.getAllByRole('article')).toHaveLength(1)
  expect(screen.getByRole('link', { name: 'Historia 1' }).getAttribute('href')).toBe(
    '/posts/historia-1',
  )
  expect(screen.getByRole('link', { name: /Página anterior/ }).getAttribute('href')).toBe('/blog')
  expect(screen.queryByText('Historia borrador')).toBeNull()
  expect(find).toHaveBeenCalledTimes(2)
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      collection: 'posts',
      page: 2,
      limit: 30,
      sort: '-publishedAt,-id',
      where: { _status: { equals: 'published' } },
    }),
  )
})
