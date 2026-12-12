import Link from 'next/link'

import { FlowerSprig } from '@/components/FlowerSprig'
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
    select: { title: true, slug: true, publishedAt: true, meta: { description: true } },
  })

  return (
    <main className="blog-page site-shell">
      <header className="blog-page__header">
        <div>
          <h1>Historias entre puntadas</h1>
          <p className="blog-page__intro">
            Ideas, procesos y pequeñas historias de Mis Cositas y Más.
          </p>
        </div>
        <FlowerSprig className="blog-page__flowers" />
      </header>

      {posts.docs.length > 0 ? (
        <div className="blog-notebook">
          {posts.docs.map((post) => (
            <article className="blog-note" key={post.id}>
              {post.publishedAt && (
                <time dateTime={post.publishedAt}>
                  {new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' }).format(
                    new Date(post.publishedAt),
                  )}
                </time>
              )}
              <h2>
                <Link href={`/posts/${encodeURIComponent(post.slug)}/`}>{post.title}</Link>
              </h2>
              {post.meta?.description && <p>{post.meta.description}</p>}
              <Link className="text-link" href={`/posts/${encodeURIComponent(post.slug)}/`}>
                Leer la historia →
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="blog-empty">
          <h2>El cuaderno está esperando sus primeras historias</h2>
          <p>Aún no hay entradas publicadas. Mientras tanto, puedes pasearte por las creaciones.</p>
          <Link className="text-link" href="/portfolio">
            Explorar el portfolio →
          </Link>
        </div>
      )}
      <RSSBanner />
    </main>
  )
}
