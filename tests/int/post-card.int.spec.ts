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

test('keeps the image when one is available', () => {
  render(
    React.createElement(Card, {
      doc: {
        title: 'Con imagen',
        slug: 'con-imagen',
        meta: { image: { id: 1, alt: 'Ovillo', createdAt: '', updatedAt: '' } },
      },
      relationTo: 'posts',
    }),
  )
  expect(screen.getByRole('img', { name: 'Ovillo' })).toBeTruthy()
})
