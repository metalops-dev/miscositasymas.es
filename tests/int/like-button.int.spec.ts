import React from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { LikeButton } from '@/components/LikeButton'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('loads and toggles the like for an item', async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ count: 3, liked: false }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ count: 4, liked: true }) })
  vi.stubGlobal('fetch', fetchMock)
  render(React.createElement(LikeButton, { collection: 'posts', id: 7 }))
  const button = await screen.findByRole('button', { name: 'Me gusta' })
  await waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false))
  expect(button.textContent).toBe('3')
  fireEvent.click(button)
  await waitFor(() => expect(button.getAttribute('aria-pressed')).toBe('true'))
  expect(button.textContent).toBe('4')
  expect(fetchMock).toHaveBeenLastCalledWith('/api/likes?collection=posts&id=7', { method: 'POST' })
})

test('allows retrying a failed initial request', async () => {
  const fetchMock = vi
    .fn()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce({ ok: true, json: async () => ({ count: 0, liked: false }) })
  vi.stubGlobal('fetch', fetchMock)
  render(React.createElement(LikeButton, { collection: 'works', id: 1 }))
  fireEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Me gusta' }).textContent).toBe('0'),
  )
})
