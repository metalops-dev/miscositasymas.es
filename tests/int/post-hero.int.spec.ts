import React from 'react'
import { render, screen } from '@testing-library/react'
import { cleanup } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

afterEach(cleanup)

import { PostHero } from '@/heros/PostHero'
import type { Post } from '@/payload-types'

test('shows the post title and a link back to the blog without optional metadata', () => {
  render(React.createElement(PostHero, { post: { title: 'Una historia' } as Post }))

  expect(screen.getByRole('heading', { name: 'Una historia' })).toBeTruthy()
  expect(screen.getByRole('link', { name: '← Volver al blog' }).getAttribute('href')).toBe('/blog')
  expect(screen.queryByRole('img')).toBeNull()
})

test('shows a populated cover with its alternative text', () => {
  render(
    React.createElement(PostHero, {
      post: {
        title: 'Una historia',
        heroImage: {
          url: '/cover.jpg',
          alt: 'Ovillos',
          mimeType: 'image/jpeg',
          updatedAt: '2026-01-01',
        },
      } as Post,
    }),
  )
  expect(screen.getByRole('img', { name: 'Ovillos' })).toBeTruthy()
})

test.each([
  42,
  { alt: 'Sin archivo', mimeType: 'image/jpeg' },
  { url: '/video.mp4', mimeType: 'video/mp4' },
])('omits an unavailable or non-image cover', (heroImage) => {
  render(React.createElement(PostHero, { post: { title: 'Una historia', heroImage } as Post }))
  expect(screen.queryByRole('img')).toBeNull()
})
