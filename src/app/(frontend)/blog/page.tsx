import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Media } from '@/components/Media'
import { RSSBanner } from '@/components/RSSBanner'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cachedQuery } from '@/utilities/dataCache'

export const dynamic = 'force-dynamic'

const getBlogPosts = cachedQuery(
  async (page: number) => {
    const payload = await getPayload({ config: configPromise })
    return payload.find({
      collection: 'posts',
      depth: 1,
      limit: 30,
      page,
      sort: '-publishedAt,-id',
      where: { _status: { equals: 'published' } },
      select: {
        title: true,
        slug: true,
        publishedAt: true,
        heroImage: true,
        meta: { description: true },
      },
    })
  },
  ['blog-posts'],
  { tags: ['posts'], revalidate: 300 },
)

const metadata = {
  title: 'Blog de crochet y manualidades',
  description:
    'Historias, ideas y procesos de amigurumi, crochet y manualidades de Mis Cositas y Más.',
  openGraph: mergeOpenGraph({
    title: 'Blog de crochet y manualidades | miscositasymas',
    description:
      'Historias, ideas y procesos de amigurumi, crochet y manualidades de Mis Cositas y Más.',
    url: '/blog/',
  }),
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>
}) {
  const { page } = await searchParams
  const canonical =
    typeof page === 'string' &&
    /^[1-9]\d*$/.test(page) &&
    Number.isSafeInteger(Number(page)) &&
    page !== '1'
      ? `/blog/?page=${page}`
      : '/blog/'
  const title = canonical === '/blog/' ? metadata.title : `${metadata.title} - página ${page}`
  return {
    ...metadata,
    title,
    alternates: { canonical },
    openGraph: mergeOpenGraph({
      ...metadata.openGraph,
      title: `${title} | miscositasymas`,
      url: canonical,
    }),
  }
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>
}) {
  const { page: pageParam } = await searchParams
  if (pageParam !== undefined && (typeof pageParam !== 'string' || !/^[1-9]\d*$/.test(pageParam))) {
    notFound()
  }
  const page = pageParam === undefined ? 1 : Number(pageParam)
  if (!Number.isSafeInteger(page)) notFound()

  const posts = await getBlogPosts(page)

  if (page > 1 && page > posts.totalPages) notFound()

  return (
    <main className="blog-page site-shell">
      <header className="blog-page__header">
        <div>
          <h1>Historias entre puntadas</h1>
          <p className="blog-page__intro">
            Ideas, procesos y pequeñas historias de Mis Cositas y Más.
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="blog-page__flowers"
          src="/images/flower-doodle.svg"
          alt=""
          aria-hidden="true"
          width={120}
          height={120}
        />
      </header>

      {posts.docs.length > 0 ? (
        <div className="blog-notebook">
          {posts.docs.map((post) => (
            <article className="blog-note" key={post.id}>
              {typeof post.heroImage === 'object' &&
                post.heroImage?.url &&
                post.heroImage.mimeType?.startsWith('image/') && (
                  <div className="blog-note__image">
                    <Media
                      resource={post.heroImage}
                      fill
                      imgClassName="blog-note__photo"
                      size="(max-width: 48rem) 100vw, 40vw"
                    />
                  </div>
                )}
              <div className="blog-note__copy">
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
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="blog-empty">
          <div className="blog-empty__copy">
            <h2>El cuaderno está esperando sus primeras historias</h2>
            <p>
              Aún no hay entradas publicadas. Mientras tanto, puedes pasear por las creaciones o
              descubrir algún patrón.
            </p>
            <div className="blog-empty__actions">
              <Link className="button-link" href="/portfolio">
                Explorar el portfolio
              </Link>
              <Link className="text-link" href="/patrones-gratis">
                Ver patrones gratis →
              </Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="blog-empty__illustration"
            src="/images/blog-empty-notebook.webp"
            alt=""
            width={512}
            height={512}
            decoding="async"
          />
        </div>
      )}
      {posts.totalPages > 1 && (
        <nav aria-label="Paginación del blog">
          {page > 1 && (
            <Link href={page === 2 ? '/blog' : `/blog?page=${page - 1}`} rel="prev">
              ← Página anterior
            </Link>
          )}{' '}
          <span aria-current="page">
            Página {page} de {posts.totalPages}
          </span>{' '}
          {page < posts.totalPages && (
            <Link href={`/blog?page=${page + 1}`} rel="next">
              Página siguiente →
            </Link>
          )}
        </nav>
      )}
      <RSSBanner />
    </main>
  )
}
