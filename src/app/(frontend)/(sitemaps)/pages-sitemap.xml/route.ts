import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { siteConfig } from '@/utilities/siteConfig'
import { allPublishedSitemapDocs } from '@/utilities/allPublishedSitemapDocs'

const getPagesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const siteUrl = siteConfig.url
    const options = {
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 100,
      pagination: true,
      sort: 'id',
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true },
    } as const
    const [pages, works] = await Promise.all([
      allPublishedSitemapDocs((page) => payload.find({ collection: 'pages', ...options, page })),
      allPublishedSitemapDocs((page) => payload.find({ collection: 'works', ...options, page })),
    ])

    const paths = new Set([
      '/',
      '/portfolio/',
      '/patrones-gratis/',
      '/recomendaciones/',
      '/blog/',
      '/contacto/',
      '/sobre-mi/',
    ])
    const reserved = new Set([
      'home',
      'portfolio',
      'patrones-gratis',
      'recomendaciones',
      'blog',
      'contacto',
      'sobre-mi',
      'search',
      'posts',
      'obras',
      'admin',
      'api',
      'next',
    ])
    const sitemap: { loc: string; lastmod?: string }[] = [...paths].map((path) => ({
      loc: `${siteUrl}${path}`,
    }))

    for (const doc of [...works, ...pages]) {
      if (!doc.slug || reserved.has(doc.slug)) continue
      const path = `/${encodeURIComponent(doc.slug)}/`
      if (paths.has(path)) continue
      paths.add(path)
      sitemap.push({ loc: `${siteUrl}${path}`, lastmod: doc.updatedAt })
    }
    return sitemap
  },
  ['pages-sitemap'],
  { tags: ['pages-sitemap', 'works'] },
)

export async function GET() {
  const sitemap = await getPagesSitemap()

  return getServerSideSitemap(sitemap)
}
