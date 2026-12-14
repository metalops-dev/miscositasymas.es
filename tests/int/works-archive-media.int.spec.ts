import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import { WorksInfiniteArchive } from '@/components/WorksInfiniteArchive'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test.each([
  { url: '/media/image.jpg' },
  { url: '/media/image.jpg', width: 100 },
  { url: 'not-a-url', width: 100, height: 100 },
  { url: '/media/../other.jpg', width: 100, height: 100 },
  { url: '/media/\ud800.jpg', width: 100, height: 100 },
])('discards restored archive with malformed image %o', (heroImage) => {
  vi.stubGlobal('IntersectionObserver', undefined)
  sessionStorage.setItem(
    `works-archive:${location.pathname}${location.search}`,
    JSON.stringify({
      docs: [
        { id: 1, title: 'Actual', slug: 'actual' },
        { id: 2, title: 'Guardada', slug: 'guardada', heroImage },
      ],
      hasNextPage: false,
      nextPage: null,
      scrollY: 0,
      savedAt: Date.now(),
    }),
  )
  render(
    React.createElement(WorksInfiniteArchive, {
      initialDocs: [{ id: 1, title: 'Actual', slug: 'actual', publishedAt: '2025-01-01' }],
      initialHasNextPage: false,
      initialNextPage: null,
    }),
  )
  expect(screen.getByText('Actual')).toBeTruthy()
  expect(screen.queryByText('Guardada')).toBeNull()
})

test('restores a renderable image with its dimensions', async () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  sessionStorage.setItem(
    `works-archive:${location.pathname}${location.search}`,
    JSON.stringify({
      docs: [
        {
          id: 1,
          title: 'Guardada',
          slug: 'guardada',
          heroImage: { url: '/media/image.jpg', width: 100, height: 80, alt: 'Imagen' },
        },
      ],
      hasNextPage: false,
      nextPage: null,
      scrollY: 0,
      savedAt: Date.now(),
    }),
  )
  render(
    React.createElement(WorksInfiniteArchive, {
      initialDocs: [],
      initialHasNextPage: false,
      initialNextPage: null,
    }),
  )
  expect(await screen.findByAltText('Imagen')).toBeTruthy()
})
