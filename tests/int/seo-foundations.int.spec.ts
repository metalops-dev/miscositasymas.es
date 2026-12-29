import { describe, expect, it } from 'vitest'
import { canonicalURL, normalizeSeoTitle } from '@/utilities/siteConfig'
import { breadcrumbSchema, contentSchema, websiteSchema } from '@/utilities/structuredData'
import { seoExcerpt } from '@/utilities/seoExcerpt'

describe('SEO foundations', () => {
  it('uses the preferred site name and production origin', () => {
    expect(websiteSchema).toMatchObject({
      name: 'miscositasymas',
      alternateName: 'Mis Cositas y Más',
      url: 'https://miscositasymas.es/',
    })
    expect(canonicalURL('/conejo/')).toBe('https://miscositasymas.es/conejo/')
    expect(normalizeSeoTitle('Conejo | Mis Cositas y Más')).toBe('Conejo')
  })

  it('extracts visible text from Lexical content', () => {
    expect(
      seoExcerpt({ root: { children: [{ type: 'text', text: 'Un conejo hecho a mano.' }] } }),
    ).toBe('Un conejo hecho a mano.')
    expect(seoExcerpt({ root: { children: [] } })).toBeUndefined()
  })

  it('describes navigation breadcrumbs with absolute URLs', () => {
    expect(
      breadcrumbSchema([
        { name: 'Inicio', path: '/' },
        { name: 'Portfolio', path: '/portfolio/' },
      ]),
    ).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { position: 1, name: 'Inicio', item: 'https://miscositasymas.es/' },
        { position: 2, name: 'Portfolio', item: 'https://miscositasymas.es/portfolio/' },
      ],
    })
  })

  it('uses authentic creation images without commercial markup', () => {
    const schema = contentSchema(
      'CreativeWork',
      { title: 'Conejo', heroImage: { url: '/media/conejo.jpg', mimeType: 'image/jpeg' } },
      '/conejo/',
    )
    expect(schema).toMatchObject({
      '@type': 'CreativeWork',
      name: 'Conejo',
      image: ['https://miscositasymas.es/media/conejo.jpg'],
    })
    expect(schema).not.toHaveProperty('offers')
  })
})
