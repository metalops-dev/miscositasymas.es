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

  await screen.findByText('No se pudieron cargar más obras.')
  expect(fetchMock).toHaveBeenCalledTimes(1)
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  })
  await waitFor(() =>
    expect(screen.getByText('Has llegado al principio del ovillo ♡')).toBeTruthy(),
  )
  expect(fetchMock).toHaveBeenCalledTimes(2)
})
