import React from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { LikeButton } from '@/components/LikeButton'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test.each([false, true])(
  'animates a confirmed like only when reduced motion is %s',
  async (reducedMotion) => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: reducedMotion })),
    )
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce({ ok: true, json: async () => ({ count: 0, liked: false }) })
        .mockResolvedValueOnce({ ok: true, json: async () => ({ count: 1, liked: true }) })
        .mockResolvedValueOnce({ ok: true, json: async () => ({ count: 0, liked: false }) }),
    )
    render(React.createElement(LikeButton, { collection: 'works', id: 1 }))
    const button = screen.getByRole('button', { name: 'Me gusta' })
    const heart = button.querySelector('svg')!
    const animate = vi.fn()
    Object.defineProperty(heart, 'animate', { value: animate })
    Object.defineProperty(heart, 'getAnimations', { value: () => [] })
    await waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false))
    expect(animate).not.toHaveBeenCalled()
    fireEvent.click(button)
    await waitFor(() => expect(button.getAttribute('aria-pressed')).toBe('true'))
    expect(animate).toHaveBeenCalledTimes(reducedMotion ? 0 : 1)
    fireEvent.click(button)
    await waitFor(() => expect(button.getAttribute('aria-pressed')).toBe('false'))
    expect(animate).toHaveBeenCalledTimes(reducedMotion ? 0 : 1)
  },
)

test('does not animate a failed like', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ count: 0, liked: false }) })
      .mockResolvedValueOnce({ ok: false }),
  )
  render(React.createElement(LikeButton, { collection: 'posts', id: 1 }))
  const button = screen.getByRole('button', { name: 'Me gusta' })
  const animate = vi.fn()
  Object.defineProperty(button.querySelector('svg')!, 'animate', { value: animate })
  await waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false))
  fireEvent.click(button)
  await screen.findByText(/No se pudo cargar o actualizar/)
  expect(animate).not.toHaveBeenCalled()
})
