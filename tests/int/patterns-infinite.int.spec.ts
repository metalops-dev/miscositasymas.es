import React from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { PatternsInfiniteArchive } from '@/components/PatternsInfiniteArchive'

const initial = { id: 1, title: 'Oso', slug: 'oso', publishedAt: '2025-01-01' }
const next = { id: 2, title: 'Conejo', slug: 'conejo', publishedAt: '2025-01-01' }

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('loads additional works without duplicates and stops at the final page', async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValue({ ok: true, json: async () => ({ docs: [initial, next], nextPage: null }) })
  vi.stubGlobal('fetch', fetcher)
  render(
    React.createElement(PatternsInfiniteArchive, { initialDocs: [initial], initialNextPage: 2 }),
  )
  expect(document.querySelector('.archive-gallery--settled')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Ver más patrones' }))
  await screen.findByRole('heading', { name: 'Conejo' })
  expect(document.querySelector('.archive-gallery--settled')).toBeTruthy()
  expect(screen.getAllByRole('heading', { name: 'Oso' })).toHaveLength(1)
  expect(fetcher).toHaveBeenCalledWith('/api/patterns-archive?page=2', { cache: 'no-store' })
  expect(screen.queryByRole('button', { name: 'Ver más patrones' })).toBeNull()
})

test('offers a retry after a failed request', async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce({ ok: false })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ docs: [next], nextPage: null }) })
  vi.stubGlobal('fetch', fetcher)
  render(
    React.createElement(PatternsInfiniteArchive, { initialDocs: [initial], initialNextPage: 2 }),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Ver más patrones' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Conejo' })).toBeTruthy())
  expect(fetcher).toHaveBeenCalledTimes(2)
})
