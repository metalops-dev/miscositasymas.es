import React from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import { WorksInfiniteArchive } from '@/components/WorksInfiniteArchive'

vi.mock('@/components/WorkCard', () => ({ WorkCard: () => null }))

afterEach(() => {
  vi.unstubAllGlobals()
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
