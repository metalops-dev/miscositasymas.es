import { getPayload } from 'payload'
import { NextResponse } from 'next/server'

import configPromise from '@payload-config'
import { getServerSideURL } from '@/utilities/getURL'

function escapeXML(value: string) {
  return value.replace(
    /[<>&'"]/g,
    (character) =>
      ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[character] ??
      character,
  )
}

export async function GET() {
  const payload = await getPayload({ config: configPromise })
  const [posts, works] = await Promise.all([
    payload.find({
      collection: 'posts',
      depth: 0,
      limit: 50,
      pagination: false,
      where: { _status: { equals: 'published' } },
      select: { title: true, slug: true, publishedAt: true, updatedAt: true },
    }),
    payload.find({
      collection: 'works',
      depth: 0,
      limit: 50,
      pagination: false,
      sort: '-publishedAt,-id',
      where: { _status: { equals: 'published' } },
      select: { title: true, slug: true, publishedAt: true, updatedAt: true },
    }),
  ])
  const items = [
    ...posts.docs.map((item) => ({ ...item, link: `/posts/${item.slug}/` })),
    ...works.docs.map((item) => ({ ...item, link: `/${item.slug}/` })),
  ]
    .sort(
      (a, b) =>
        new Date(b.publishedAt ?? b.updatedAt).getTime() -
        new Date(a.publishedAt ?? a.updatedAt).getTime(),
    )
    .slice(0, 50)
  const siteURL = getServerSideURL()
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Mis Cositas y Más</title><link>${siteURL}</link><description>Nuevas historias y obras de Mis Cositas y Más.</description><link>${siteURL}/blog/rss.xml</link>${items.map((item) => `<item><title>${escapeXML(item.title)}</title><link>${siteURL}${item.link}</link><guid>${siteURL}${item.link}</guid><pubDate>${new Date(item.publishedAt ?? item.updatedAt).toUTCString()}</pubDate></item>`).join('')}</channel></rss>`
  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=86400',
    },
  })
}
