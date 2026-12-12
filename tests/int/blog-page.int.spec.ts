import React from 'react'
import { render, screen, cleanup } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

const find = vi.fn()
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('@/components/RSSBanner', () => ({ RSSBanner: () => null }))

import BlogPage from '@/app/(frontend)/blog/page'

afterEach(cleanup)

test('offers the portfolio when there are no published posts', async () => {
  find.mockResolvedValue({ docs: [] })
  render(await BlogPage())
  expect(screen.getByRole('link', { name: /Explorar el portfolio/ }).getAttribute('href')).toBe(
    '/portfolio',
  )
  expect(find).toHaveBeenCalledWith(
    expect.objectContaining({ where: { _status: { equals: 'published' } } }),
  )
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
  })
  render(await BlogPage())
  expect(screen.getByRole('link', { name: 'Una tarde de ganchillo' }).getAttribute('href')).toBe(
    '/posts/una-tarde',
  )
  expect(screen.getByText('Una historia de ovillos.')).toBeTruthy()
})
