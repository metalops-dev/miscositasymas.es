import { beforeEach, describe, expect, it, vi } from 'vitest'

const find = vi.fn()
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn }))
vi.mock('next-sitemap', () => ({ getServerSideSitemap: (entries: unknown) => entries }))

import { GET as getPagesSitemap } from '../../src/app/(frontend)/(sitemaps)/pages-sitemap.xml/route'
import { GET as getPostsSitemap } from '../../src/app/(frontend)/(sitemaps)/posts-sitemap.xml/route'

describe('sitemaps', () => {
  beforeEach(() => {
    find.mockReset()
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://example.test/')
  })

  it('includes indexable static pages and published works without duplicate or reserved paths', async () => {
    find.mockImplementation(({ collection }) => ({
      docs:
        collection === 'works'
          ? [
              { slug: 'muñeca', updatedAt: '2024-01-01' },
              { slug: 'blog', updatedAt: '2024-01-01' },
            ]
          : [
              { slug: 'muñeca', updatedAt: '2023-01-01' },
              { slug: 'home', updatedAt: '2023-01-01' },
              { slug: 'search', updatedAt: '2023-01-01' },
            ],
    }))

    expect(await getPagesSitemap()).toEqual([
      { loc: 'https://example.test/' },
      { loc: 'https://example.test/portfolio/' },
      { loc: 'https://example.test/blog/' },
      { loc: 'https://example.test/contacto/' },
      { loc: 'https://example.test/sobre-mi/' },
      { loc: 'https://example.test/mu%C3%B1eca/', lastmod: '2024-01-01' },
    ])
    expect(find).toHaveBeenCalledTimes(2)
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'works',
        overrideAccess: false,
        draft: false,
        where: { _status: { equals: 'published' } },
      }),
    )
  })

  it('uses canonical trailing-slash URLs for published posts', async () => {
    find.mockResolvedValue({ docs: [{ slug: 'año-nuevo', updatedAt: '2024-01-01' }] })
    expect(await getPostsSitemap()).toEqual([
      { loc: 'https://example.test/posts/a%C3%B1o-nuevo/', lastmod: '2024-01-01' },
    ])
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'posts',
        overrideAccess: false,
        draft: false,
        where: { _status: { equals: 'published' } },
      }),
    )
  })
})
