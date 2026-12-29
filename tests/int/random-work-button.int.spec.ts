import React from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { RandomWorkButton } from '@/components/RandomWorkButton'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  push.mockReset()
})

const button = () => screen.getByRole('button', { name: /Sorpréndeme/ })

test.each([
  ['network error', () => Promise.reject(new Error('offline'))],
  ['HTTP error', () => Promise.resolve({ ok: false })],
  [
    'invalid JSON',
    () => Promise.resolve({ ok: true, json: () => Promise.reject(new Error('invalid')) }),
  ],
  [
    'missing slug',
    () => Promise.resolve({ ok: true, json: () => Promise.resolve({ slug: null }) }),
  ],
  ['invalid slug', () => Promise.resolve({ ok: true, json: () => Promise.resolve({ slug: 123 }) })],
  ['empty slug', () => Promise.resolve({ ok: true, json: () => Promise.resolve({ slug: ' ' }) })],
])('shows an error and allows retry after a %s', async (_name, failure) => {
  const fetchMock = vi
    .fn()
    .mockImplementationOnce(failure)
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ slug: 'obra especial' }),
    })
  vi.stubGlobal('fetch', fetchMock)
  render(React.createElement(RandomWorkButton))

  fireEvent.click(button())
  expect((await screen.findByRole('alert')).textContent).toContain('Inténtalo de nuevo')
  expect(button().hasAttribute('disabled')).toBe(false)
  expect(push).not.toHaveBeenCalled()

  fireEvent.click(button())
  await waitFor(() => expect(push).toHaveBeenCalledWith('/obra%20especial/'))
  expect(screen.queryByRole('alert')).toBeNull()
  expect(fetchMock).toHaveBeenCalledTimes(2)
})

test('prevents concurrent requests and shows loading feedback', async () => {
  let resolve!: (value: unknown) => void
  const fetchMock = vi.fn(
    () =>
      new Promise((done) => {
        resolve = done
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  render(React.createElement(RandomWorkButton))
  const element = button()

  act(() => {
    element.click()
    element.click()
  })
  expect(fetchMock).toHaveBeenCalledTimes(1)
  expect(
    screen.getByRole('button', { name: 'Buscando una cosita…' }).hasAttribute('disabled'),
  ).toBe(true)

  await act(async () => {
    resolve({ ok: true, json: async () => ({ slug: 'obra' }) })
  })
  expect(push).toHaveBeenCalledWith('/obra/')
  expect(button().hasAttribute('disabled')).toBe(false)
})

test('requests only pattern works with custom pattern copy', async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ slug: 'oso' }) })
  vi.stubGlobal('fetch', fetchMock)
  render(
    React.createElement(RandomWorkButton, {
      label: '🎲 Sorpréndeme con un patrón',
      patternOnly: true,
    }),
  )
  fireEvent.click(button())
  await waitFor(() => expect(push).toHaveBeenCalledWith('/oso/'))
  expect(fetchMock).toHaveBeenCalledWith('/api/works/random?patron=1')
})
