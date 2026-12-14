import { describe, expect, it } from 'vitest'
import { generateMeta } from '@/utilities/generateMeta'
import type { Media } from '@/payload-types'

describe('generateMeta', () => {
  it('uses the document metadata and the route supplied by its caller', async () => {
    const metadata = await generateMeta({
      doc: {
        title: 'Título del artículo',
        meta: {
          title: 'Título SEO',
          description: 'Descripción',
          image: { url: 'https://images.example.com/image.jpg' } as Media,
        },
      },
      path: '/posts/articulo',
    })

    expect(metadata.title).toBe('Título SEO')
    expect(metadata.openGraph).toMatchObject({
      title: 'Título SEO',
      siteName: 'Mis Cositas y Más',
      description: 'Descripción',
      url: '/posts/articulo',
      images: [{ url: 'https://images.example.com/image.jpg' }],
    })
  })

  it('falls back to the document title without a template image', async () => {
    const metadata = await generateMeta({ doc: { title: 'Una página' }, path: '/pagina' })
    expect(metadata.title).toBe('Una página')
    expect(metadata.openGraph).not.toHaveProperty('images')
  })
})
