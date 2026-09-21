import Link from 'next/link'

import { RSSBanner } from '@/components/RSSBanner'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

export default async function BlogPage() {
  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
    depth: 0,
    limit: 30,
    sort: '-publishedAt,-id',
    where: { _status: { equals: 'published' } },
    select: { title: true, slug: true, publishedAt: true },
  })

  return <main className="blog-page site-shell"><p className="eyebrow">El cuaderno</p><h1>Historias entre puntadas</h1><p className="blog-page__intro">Ideas, procesos y pequeñas historias de Mis Cositas y Más.</p><div className="blog-notebook">{posts.docs.map((post) => <article className="blog-note" key={post.id}><span className="blog-note__pin" aria-hidden="true">✿</span><p className="eyebrow">{post.publishedAt ? new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' }).format(new Date(post.publishedAt)) : 'Una historia nueva'}</p><h2><Link href={`/posts/${encodeURIComponent(post.slug)}/`}>{post.title}</Link></h2><Link className="text-link" href={`/posts/${encodeURIComponent(post.slug)}/`}>Leer la historia →</Link></article>)}</div>{posts.docs.length === 0 && <p>Aún no hay historias publicadas.</p>}<RSSBanner /></main>
}
