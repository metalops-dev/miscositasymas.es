import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'

const find = vi.fn(async ({ collection }: { collection: string }) => {
  if (collection === 'products')
    return {
      docs: [
        {
          id: 1,
          title: 'Ovillos',
          description: 'Lana',
          asin: '123',
          category: { title: 'Materiales' },
          image: { id: 10, url: '/media/creation.jpg', mimeType: 'image/jpeg' },
        },
        {
          id: 2,
          title: 'Agujas',
          description: 'Herramientas',
          asin: '456',
          category: { title: 'Herramientas' },
          image: { id: 11, url: '/media/product.jpg', mimeType: 'image/jpeg' },
        },
      ],
    }
  if (collection === 'works') return { docs: [{ heroImage: 10 }] }
  return { docs: [] }
})
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('@/components/Media', () => ({
  Media: ({ resource }: { resource: { url: string } }) =>
    createElement('img', { src: resource.url, alt: '' }),
}))

import RecommendationsPage from '@/app/(frontend)/recomendaciones/page'

test('uses a category placeholder for a creation image and retains product images', async () => {
  const html = renderToStaticMarkup(await RecommendationsPage())
  expect(html).not.toContain('/media/creation.jpg')
  expect(html).toContain('/media/product.jpg')
})
