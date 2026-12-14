import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

const find = vi.fn()
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/headers', () => ({ draftMode: async () => ({ isEnabled: false }) }))
vi.mock('@/components/PayloadRedirects', () => ({ PayloadRedirects: () => null }))
vi.mock('@/components/LivePreviewListener', () => ({ LivePreviewListener: () => null }))
vi.mock('@/components/WorkPage', () => ({ WorkPage: () => null, workMetadata: () => ({}) }))
vi.mock('@/blocks/RenderBlocks', () => ({ RenderBlocks: () => null }))
vi.mock('@/heros/RenderHero', () => ({
  RenderHero: () => React.createElement('h1', null, 'Página CMS'),
}))
vi.mock('@/heros/PostHero', () => ({ PostHero: () => React.createElement('h1', null, 'Entrada') }))
vi.mock('@/components/RichText', () => ({ default: () => null }))
vi.mock('@/blocks/RelatedPosts/Component', () => ({ RelatedPosts: () => null }))
vi.mock('@/components/RSSBanner', () => ({ RSSBanner: () => null }))
vi.mock('@/components/ShareButton', () => ({ ShareButton: () => null }))
vi.mock('@/app/(frontend)/[slug]/page.client', () => ({ default: () => null }))
vi.mock('@/app/(frontend)/posts/[slug]/page.client', () => ({ default: () => null }))

import Page from '@/app/(frontend)/[slug]/page'
import Post from '@/app/(frontend)/posts/[slug]/page'

afterEach(cleanup)

test('CMS page content has a main landmark', async () => {
  find.mockImplementation(async ({ collection }) => ({
    docs: collection === 'pages' ? [{ hero: {}, layout: [] }] : [],
  }))
  render(await Page({ params: Promise.resolve({ slug: 'pagina' }) }))
  expect(screen.getByRole('main').querySelector('article h1')?.textContent).toBe('Página CMS')
})

test('post content has a main landmark', async () => {
  find.mockResolvedValue({ docs: [{ title: 'Entrada', content: {} }] })
  render(await Post({ params: Promise.resolve({ slug: 'entrada' }) }))
  expect(screen.getByRole('main').querySelector('article h1')?.textContent).toBe('Entrada')
})
