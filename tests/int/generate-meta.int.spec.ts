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
      siteName: 'miscositasymas',
      description: 'Descripción',
      url: '/posts/articulo/',
      images: [{ url: 'https://images.example.com/image.jpg' }],
    })
  })

  it('falls back to the branded default image', async () => {
    const metadata = await generateMeta({ doc: { title: 'Una página' }, path: '/pagina' })
    expect(metadata.title).toBe('Una página')
    expect(metadata.openGraph).toMatchObject({
      images: [{ url: expect.stringContaining('/website-template-OG.webp') }],
    })
  })
  it('prefers an explicit SEO image over the featured image', async () => {
    const metadata = await generateMeta({
      doc: {
        meta: { image: { url: '/media/custom.jpg' } as Media },
        heroImage: { url: '/media/hero.jpg' } as Media,
      },
      path: '/posts/example',
      useContentImages: true,
    })
    expect(metadata.openGraph).toMatchObject({
      images: [{ url: expect.stringContaining('/media/custom.jpg') }],
    })
  })

  it('prefers the OG crop and skips unavailable or non-image gallery entries', async () => {
    const metadata = await generateMeta({
      doc: {
        heroImage: { url: '/media/file.pdf', mimeType: 'application/pdf' } as Media,
        gallery: [
          { image: 42 },
          {
            image: {
              url: '/media/gallery.jpg',
              sizes: { og: { url: '/media/gallery-og.jpg' } },
            } as Media,
          },
        ],
      },
      path: '/creation',
      useContentImages: true,
    })
    expect(metadata.openGraph).toMatchObject({
      images: [{ url: expect.stringContaining('/media/gallery-og.jpg') }],
    })
  })

  it('uses the featured image for a post without a custom image', async () => {
    const metadata = await generateMeta({
      doc: { heroImage: { url: '/media/hero.jpg' } as Media },
      path: '/posts/example',
      useContentImages: true,
    })
    expect(metadata.openGraph).toMatchObject({
      images: [{ url: expect.stringContaining('/media/hero.jpg') }],
    })
  })
})
