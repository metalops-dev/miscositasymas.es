import React from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import { WorksInfiniteArchive } from '@/components/WorksInfiniteArchive'

vi.mock('@/components/WorkCard', () => ({
  WorkCard: ({ work }: { work: { title: string; slug: string } }) =>
    React.createElement('a', { href: `/${work.slug}` }, work.title),
}))

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('restores loaded cards and scroll position without fetching earlier pages', async () => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ docs: [], hasNextPage: false, nextPage: null }),
  })
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private callback: IntersectionObserverCallback) {}
      observe() {
        this.callback(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        )
      }
      disconnect() {}
    },
  )
  sessionStorage.setItem(
    `works-archive:${location.pathname}${location.search}`,
    JSON.stringify({
      docs: [{ id: 1, title: 'Guardada', slug: 'guardada' }],
      nextPage: 3,
      hasNextPage: true,
      scrollY: 900,
      savedAt: Date.now(),
    }),
  )

  render(
    React.createElement(WorksInfiniteArchive, {
      initialDocs: [],
      initialHasNextPage: true,
      initialNextPage: 2,
    }),
  )

  await screen.findByText('Guardada')
  await waitFor(() => expect(scrollTo).toHaveBeenCalledWith({ top: 900, behavior: 'instant' }))
  expect(fetchMock).not.toHaveBeenCalled()
  fireEvent.wheel(window)
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
})

test('saves the loaded archive when opening a work', async () => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  vi.spyOn(window, 'scrollY', 'get').mockReturnValue(725)
  render(
    React.createElement(WorksInfiniteArchive, {
      initialDocs: [{ id: 1, title: 'Mi obra', slug: 'mi-obra', publishedAt: '2025-01-01' }],
      initialHasNextPage: true,
      initialNextPage: 2,
    }),
  )
  const link = screen.getByRole('link', { name: 'Mi obra' })
  link.addEventListener('click', (event) => event.preventDefault())
  fireEvent.click(link)
  const saved = JSON.parse(
    sessionStorage.getItem(`works-archive:${location.pathname}${location.search}`)!,
  )
  expect(saved).toMatchObject({ scrollY: 725, nextPage: 2, docs: [{ id: 1 }] })
})

test('stops automatic loading after an error and allows a manual retry', async () => {
  const fetchMock = vi
    .fn()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ docs: [], hasNextPage: false, nextPage: null }),
    })
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private callback: IntersectionObserverCallback) {}
      observe() {
        this.callback(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        )
      }
      disconnect() {}
    },
  )

  render(
    React.createElement(WorksInfiniteArchive, {
      initialDocs: [],
      initialHasNextPage: true,
      initialNextPage: 2,
    }),
  )

  await screen.findByText('Se nos ha enredado el hilo. ¿Volvemos a intentarlo?')
  expect(fetchMock).toHaveBeenCalledTimes(1)
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  })
  await waitFor(() =>
    expect(screen.getByText(/Parece que este ovillo se nos ha escapado/)).toBeTruthy(),
  )
  expect(fetchMock).toHaveBeenCalledTimes(2)
})

test('loads only once when observer fires repeatedly before rendering', async () => {
  const fetchMock = vi.fn().mockReturnValue(new Promise(() => {}))
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private callback: IntersectionObserverCallback) {}
      observe() {
        const entry = [{ isIntersecting: true } as IntersectionObserverEntry]
        this.callback(entry, this as unknown as IntersectionObserver)
        this.callback(entry, this as unknown as IntersectionObserver)
      }
      disconnect() {}
    },
  )
  render(
    React.createElement(WorksInfiniteArchive, {
      initialDocs: [],
      initialHasNextPage: true,
      initialNextPage: 2,
    }),
  )
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
})

test('retries a cached 404 without treating it as an exhausted archive', async () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({ ok: false, status: 404 })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        docs: [{ id: 2, title: 'Nueva', slug: 'nueva' }],
        hasNextPage: false,
        nextPage: null,
      }),
    })
  vi.stubGlobal('fetch', fetchMock)
  render(
    React.createElement(WorksInfiniteArchive, {
      category: 'crochet',
      initialDocs: [],
      initialHasNextPage: true,
      initialNextPage: 2,
    }),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Ver más creaciones' }))
  await screen.findByText('Se nos ha enredado el hilo. ¿Volvemos a intentarlo?')
  expect(screen.queryByText(/Parece que este ovillo se nos ha escapado/)).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  await screen.findByText('Nueva')
  expect(fetchMock).toHaveBeenNthCalledWith(1, '/api/works-archive?page=2&categoria=crochet', {
    cache: 'force-cache',
  })
  expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/works-archive?page=2&categoria=crochet', {
    cache: 'no-store',
  })
})

test.each([
  '{',
  JSON.stringify({
    docs: [null],
    hasNextPage: false,
    nextPage: null,
    scrollY: 0,
    savedAt: Date.now(),
  }),
  JSON.stringify({
    docs: [],
    hasNextPage: false,
    nextPage: null,
    scrollY: 0,
    savedAt: Date.now() - 31 * 60 * 1000,
  }),
  'x'.repeat(500_001),
  JSON.stringify({ docs: [], hasNextPage: true, nextPage: -1, scrollY: 0, savedAt: Date.now() }),
])('ignores invalid or stale saved archives', (saved) => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const key = `works-archive:${location.pathname}${location.search}`
  sessionStorage.setItem(key, saved)
  render(
    React.createElement(WorksInfiniteArchive, {
      initialDocs: [{ id: 1, title: 'Actual', slug: 'actual', publishedAt: '2025-01-01' }],
      initialHasNextPage: false,
      initialNextPage: null,
    }),
  )
  expect(screen.getByText('Actual')).toBeTruthy()
  expect(sessionStorage.getItem(key)).toBeNull()
})
