import React from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import type { Media } from '@/payload-types'
import { PhotoAlbum } from '@/components/WorkPage/PhotoAlbum'

vi.mock('@/components/Media', () => ({
  Media: ({ resource }: { resource: Media }) => React.createElement('span', null, resource.alt),
}))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test('expands a long gallery and navigates the enlarged photos', () => {
  const images = Array.from(
    { length: 6 },
    (_, index) => ({ id: index + 1, alt: `Imagen ${index + 1}` }) as Media,
  )
  const showModal = vi.fn()
  HTMLDialogElement.prototype.showModal = showModal
  render(React.createElement(PhotoAlbum, { images }))
  expect(screen.queryByRole('button', { name: /Ampliar foto 5/ })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Ver todas las fotos (6)' }))
  fireEvent.click(screen.getByRole('button', { name: /Ampliar foto 5/ }))
  expect(showModal).toHaveBeenCalledOnce()
  const dialog = document.querySelector('dialog')!
  expect(dialog.textContent).toContain('5 / 6')
  fireEvent.keyDown(dialog, { key: 'ArrowRight' })
  expect(dialog.textContent).toContain('6 / 6')
  fireEvent.click(screen.getByRole('button', { name: 'Siguiente', hidden: true }))
  expect(dialog.textContent).toContain('1 / 6')
})
