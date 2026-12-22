import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { readFileSync } from 'node:fs'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock('@/components/Media', () => ({
  Media: ({ resource }: { resource: { alt: string } }) =>
    React.createElement('img', { alt: resource.alt }),
}))

import { Card } from '@/components/Card'

afterEach(cleanup)

test('uses the readable site palette and omits a missing-image placeholder', () => {
  const { container } = render(
    React.createElement(Card, {
      doc: { title: 'Una historia', slug: 'una-historia', meta: { image: null } },
      relationTo: 'posts',
    }),
  )
  const card = container.querySelector('article')
  expect(card?.classList.contains('post-card')).toBe(true)
  expect(screen.getByRole('link', { name: 'Una historia' }).getAttribute('href')).toBe(
    '/posts/una-historia',
  )
  expect(screen.queryByText('No image')).toBeNull()
  expect(container.querySelector('img')).toBeNull()

  const css = readFileSync('src/app/(frontend)/globals.css', 'utf8')
  expect(css).toMatch(
    /\.post-card\s*\{[^}]*background:\s*var\(--paper\);[^}]*color:\s*var\(--ink\)/,
  )
})

const heroImage = { id: 1, alt: 'Portada', createdAt: '', updatedAt: '' }
const metaImage = { id: 2, alt: 'SEO', createdAt: '', updatedAt: '' }

test('uses the SEO image when both images are available', () => {
  render(
    React.createElement(Card, {
      doc: { title: 'Historia', slug: 'historia', heroImage, meta: { image: metaImage } },
    }),
  )
  expect(screen.getByRole('img', { name: 'SEO' })).toBeTruthy()
})

test('falls back to the featured image when SEO image is missing or unpopulated', () => {
  const { rerender } = render(
    React.createElement(Card, {
      doc: { title: 'Historia', slug: 'historia', heroImage, meta: { image: null } },
    }),
  )
  expect(screen.getByRole('img', { name: 'Portada' })).toBeTruthy()
  rerender(
    React.createElement(Card, {
      doc: { title: 'Historia', slug: 'historia', heroImage, meta: { image: 2 } },
    }),
  )
  expect(screen.getByRole('img', { name: 'Portada' })).toBeTruthy()
})
