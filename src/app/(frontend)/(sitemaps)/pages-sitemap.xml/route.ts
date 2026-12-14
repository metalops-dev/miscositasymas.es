import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getServerSideURL } from '@/utilities/getURL'

const getPagesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const siteUrl = getServerSideURL().replace(/\/$/, '')
    const options = {
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true },
    } as const
    const [pages, works] = await Promise.all([
      payload.find({ collection: 'pages', ...options }),
      payload.find({ collection: 'works', ...options }),
    ])

    const paths = new Set(['/', '/portfolio/', '/blog/', '/contacto/', '/sobre-mi/'])
    const reserved = new Set([
      'home',
      'portfolio',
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

    for (const doc of [...works.docs, ...pages.docs]) {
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
