import React from 'react'
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { PostHero } from '@/heros/PostHero'
import type { Post } from '@/payload-types'

test('shows the post title and a link back to the blog without optional metadata', () => {
  render(React.createElement(PostHero, { post: { title: 'Una historia' } as Post }))

  expect(screen.getByRole('heading', { name: 'Una historia' })).toBeTruthy()
  expect(screen.getByRole('link', { name: '← Volver al blog' }).getAttribute('href')).toBe('/blog')
})
