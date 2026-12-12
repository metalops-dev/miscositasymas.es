import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

const find = vi.fn()
vi.mock('next/font/google', () => ({ Nunito: () => ({ className: 'nunito' }) }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('@/components/Media', () => ({
  Media: ({ resource }: { resource: { id: number } }) =>
    React.createElement('span', null, `Foto ${resource.id}`),
}))
vi.mock('@/components/RichText', () => ({
  default: () => React.createElement('p', null, 'Historia'),
}))
vi.mock('@/components/RSSBanner', () => ({ RSSBanner: () => null }))

import { WorkPage } from '@/components/WorkPage'

afterEach(cleanup)

test('shows the cover once when it also appears in the gallery', async () => {
  find.mockResolvedValue({
    docs: [
      {
        title: 'Una creación',
        heroImage: { id: 1 },
        gallery: [{ image: { id: 1 } }, { image: { id: 2 } }],
        content: {},
      },
    ],
  })
  render(await WorkPage({ slug: 'una-creacion' }))

  expect(screen.getAllByText('Foto 1')).toHaveLength(1)
  expect(screen.getByText('Foto 2')).toBeTruthy()
  expect(screen.getByText('Historia')).toBeTruthy()
})

test('renders a work without a cover or gallery', async () => {
  find.mockResolvedValue({ docs: [{ title: 'Otra creación', content: {} }] })
  render(await WorkPage({ slug: 'otra-creacion' }))
  expect(screen.getByRole('heading', { name: 'Otra creación' })).toBeTruthy()
})
