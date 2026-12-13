import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { ShareButton } from '@/components/ShareButton'

afterEach(cleanup)

test('shares the current page and title through the main social platforms', () => {
  render(React.createElement(ShareButton, { title: 'Una creación & más', image: '/foto.jpg' }))
  const facebook = new URL(
    screen.getByRole('link', { name: 'Compartir en Facebook' }).getAttribute('href')!,
  )
  const x = new URL(screen.getByRole('link', { name: 'Compartir en X' }).getAttribute('href')!)
  const pinterest = new URL(
    screen.getByRole('link', { name: 'Compartir en Pinterest' }).getAttribute('href')!,
  )
  const whatsapp = new URL(
    screen.getByRole('link', { name: 'Compartir por WhatsApp' }).getAttribute('href')!,
  )
  expect(facebook.searchParams.get('u')).toBe(window.location.href)
  expect(x.searchParams.get('url')).toBe(window.location.href)
  expect(x.searchParams.get('text')).toBe('Una creación & más')
  expect(pinterest.searchParams.get('url')).toBe(window.location.href)
  expect(pinterest.searchParams.get('media')).toBe(new URL('/foto.jpg', window.location.href).href)
  expect(whatsapp.searchParams.get('text')).toBe(`Una creación & más ${window.location.href}`)
  expect(screen.getByRole('link', { name: 'Compartir por correo' }).getAttribute('href')).toContain(
    'mailto:',
  )
})

test('allows Pinterest to find an image when no cover exists', () => {
  render(React.createElement(ShareButton, { title: 'Sin imagen' }))
  const pinterest = new URL(
    screen.getByRole('link', { name: 'Compartir en Pinterest' }).getAttribute('href')!,
  )
  expect(pinterest.searchParams.has('media')).toBe(false)
})
