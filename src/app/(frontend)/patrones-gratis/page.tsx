import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

import { Media } from '@/components/Media'
import { PatternLinks, safePatternLinks } from '@/components/PatternLinks'
import { parsePage } from '@/utilities/parsePage'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export const dynamic = 'force-dynamic'

const title = 'Patrones gratis de crochet y amigurumi'
const description = 'Descubre creaciones y patrones gratis de crochet y amigurumi.'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string | string[] }>
}) {
  const page = parsePage((await searchParams).pagina)
  const canonical = page && page > 1 ? `/patrones-gratis/?pagina=${page}` : '/patrones-gratis/'
  const pageTitle = page && page > 1 ? `${title} - página ${page}` : title
  return {
    title: pageTitle,
    description,
    alternates: { canonical },
    openGraph: mergeOpenGraph({
      title: `${pageTitle} | miscositasymas`,
      description,
      url: canonical,
    }),
  }
}

export default async function PatternsPage({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string | string[] }>
}) {
  const page = parsePage((await searchParams).pagina)
  if (page === null) notFound()
  const payload = await getPayload({ config: configPromise })
  const tags = await payload.find({
    collection: 'tags',
    where: { slug: { equals: 'patrones-gratis' } },
    limit: 1,
    depth: 0,
  })
  const tagId = tags.docs[0]?.id
  const works = await payload.find({
    collection: 'works',
    depth: 1,
    limit: 12,
    page,
    sort: '-publishedAt,-id',
    select: {
      title: true,
      slug: true,
      heroImage: true,
      publishedAt: true,
      categories: true,
      patternLinks: true,
    },
    where: {
      and: [
        { _status: { equals: 'published' } },
        {
          or: [
            { 'patternLinks.url': { exists: true } },
            ...(tagId != null ? [{ tags: { equals: tagId } }] : []),
          ],
        },
      ],
    },
  })
  if (page > 1 && page > works.totalPages) notFound()

  return (
    <main className="archive site-shell">
      <header className="archive__header">
        <h1>Patrones gratis</h1>
        <p>
          Descubre mis creaciones con patrones gratuitos. Abre cada creación para ver sus detalles
          y, cuando esté disponible, el enlace al patrón.
        </p>
      </header>
      {works.docs.length ? (
        <div className="patterns-list">
          {works.docs.map((work) => {
            const image = typeof work.heroImage === 'object' ? work.heroImage : null
            const links = safePatternLinks(work.patternLinks)
            return (
              <article className="patterns-entry" key={work.id}>
                <Link
                  className="patterns-entry__image"
                  href={`/${work.slug}`}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  {image ? (
                    <Media
                      resource={image}
                      imgClassName="patterns-entry__photo"
                      size="(min-width: 48rem) 12rem, 7rem"
                    />
                  ) : (
                    <span>{work.title.slice(0, 1)}</span>
                  )}
                </Link>
                <div className="patterns-entry__content">
                  <h2>
                    <Link href={`/${work.slug}`}>{work.title}</Link>
                  </h2>
                  {links.length > 0 ? (
                    <PatternLinks links={links} />
                  ) : (
                    <Link href={`/${work.slug}`}>Ver creación</Link>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <p>Todavía no hay patrones disponibles.</p>
      )}
      {(page > 1 || works.hasNextPage) && (
        <nav aria-label="Páginas de patrones gratis">
          {page > 1 && (
            <Link
              href={page === 2 ? '/patrones-gratis' : `/patrones-gratis?pagina=${page - 1}`}
              rel="prev"
            >
              Página anterior
            </Link>
          )}{' '}
          {works.hasNextPage && (
            <Link href={`/patrones-gratis?pagina=${page + 1}`} rel="next">
              Página siguiente
            </Link>
          )}
        </nav>
      )}
    </main>
  )
}
