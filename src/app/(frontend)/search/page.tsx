import configPromise from '@payload-config'
import Link from 'next/link'
import type { Metadata } from 'next/types'
import { getPayload } from 'payload'

import { FlowerSprig } from '@/components/FlowerSprig'
import { Media } from '@/components/Media'
import { Search } from '@/search/Component'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import PageClient from './page.client'

type Args = {
  searchParams: Promise<{
    q?: string | string[]
  }>
}

export default async function SearchPage({ searchParams }: Args) {
  const { q } = await searchParams
  const query = typeof q === 'string' ? q.trim() : ''
  const payload = await getPayload({ config: configPromise })

  const posts = await payload.find({
    collection: 'search',
    depth: 1,
    limit: 12,
    select: {
      title: true,
      slug: true,
      categories: true,
      meta: true,
    },
    pagination: false,
    ...(query
      ? {
          where: {
            or: [
              { title: { like: query } },
              { 'meta.description': { like: query } },
              { 'meta.title': { like: query } },
              { slug: { like: query } },
            ],
          },
        }
      : {}),
  })

  return (
    <main className="search-page site-shell">
      <PageClient />
      <header className="search-page__header">
        <div>
          <h1>Encuentra tu próxima idea</h1>
          <p>Busca historias, creaciones y patrones entre las páginas del cuaderno.</p>
        </div>
        <FlowerSprig className="search-page__flowers" />
      </header>

      <div className="search-page__form">
        <Search initialValue={query} />
      </div>

      {query && (
        <p className="search-page__summary" aria-live="polite">
          {posts.totalDocs} {posts.totalDocs === 1 ? 'resultado' : 'resultados'} para «{query}»
        </p>
      )}

      {posts.docs.length > 0 ? (
        <div className="search-results">
          {posts.docs.map((post) => {
            const title = post.title ?? 'Sin título'
            const slug = post.slug ?? ''
            const image =
              post.meta?.image && typeof post.meta.image === 'object' ? post.meta.image : null
            return (
              <article className="search-result" key={post.id}>
                <div className="search-result__image">
                  {image ? (
                    <Media
                      resource={image}
                      imgClassName="search-result__photo"
                      size="(max-width: 48rem) 7rem, 10rem"
                    />
                  ) : (
                    <span aria-hidden="true">{title.slice(0, 1)}</span>
                  )}
                </div>
                <div className="search-result__copy">
                  <h2>
                    <Link href={`/posts/${encodeURIComponent(slug)}/`}>{title}</Link>
                  </h2>
                  {post.meta?.description && <p>{post.meta.description}</p>}
                  <Link className="text-link" href={`/posts/${encodeURIComponent(slug)}/`}>
                    Leer la historia →
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="search-empty">
          <h2>{query ? `No hay resultados para «${query}»` : 'Todavía no hay nada para buscar'}</h2>
          <p>Prueba con otra palabra o vuelve a estas páginas para seguir descubriendo.</p>
          <div className="search-empty__actions">
            <Link className="button-link" href="/portfolio">
              Explorar creaciones
            </Link>
            <Link className="text-link" href="/patrones-gratis">
              Ver patrones gratis →
            </Link>
            <Link className="text-link" href="/blog">
              Leer el blog →
            </Link>
          </div>
        </div>
      )}
    </main>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'Buscar',
    description: 'Busca historias, creaciones y patrones en Mis Cositas y Más.',
    robots: { index: false, follow: true },
    openGraph: mergeOpenGraph({
      title: 'Buscar | miscositasymas',
      url: '/search/',
    }),
  }
}
