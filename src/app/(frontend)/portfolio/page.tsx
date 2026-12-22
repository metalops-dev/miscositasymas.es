import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { FlowerSprig } from '@/components/FlowerSprig'
import { RandomWorkButton } from '@/components/RandomWorkButton'
import { RSSBanner } from '@/components/RSSBanner'
import { WorksInfiniteArchive } from '@/components/WorksInfiniteArchive'
import { parsePage } from '@/utilities/parsePage'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

const metadata = {
  title: 'Creaciones de crochet y amigurumi',
  description:
    'Explora el archivo de creaciones de amigurumi, crochet y otras manualidades de Mis Cositas y Más.',
  openGraph: mergeOpenGraph({
    title: 'Creaciones de crochet y amigurumi | miscositasymas',
    description:
      'Explora el archivo de creaciones de amigurumi, crochet y otras manualidades de Mis Cositas y Más.',
    url: '/portfolio/',
  }),
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; pagina?: string | string[] }>
}) {
  const { categoria, pagina } = await searchParams
  const query = new URLSearchParams()
  if (typeof categoria === 'string' && categoria) query.set('categoria', categoria)
  const page = parsePage(pagina)
  if (page !== null && page > 1) query.set('pagina', String(page))
  const suffix = query.toString()
  const canonical = `/portfolio/${suffix ? `?${suffix}` : ''}`
  if (typeof categoria === 'string' && categoria && page !== null) {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'categories',
      depth: 0,
      limit: 1,
      overrideAccess: false,
      where: { slug: { equals: categoria } },
    })
    const category = result.docs[0]
    if (!category) {
      return {
        ...metadata,
        alternates: { canonical: '/portfolio/' },
        robots: { index: false, follow: true },
      }
    }
    const title = `Creaciones de ${category.title}${page > 1 ? ` - página ${page}` : ''}`
    const description = `Descubre las creaciones de ${category.title} hechas a mano por Emar, con fotografías e historias.`
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: mergeOpenGraph({
        title: `${title} | miscositasymas`,
        description,
        url: canonical,
      }),
    }
  }
  const title = page && page > 1 ? `${metadata.title} - página ${page}` : metadata.title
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

const PAGE_SIZE = 12

export default async function WorksArchive({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; pagina?: string | string[] }>
}) {
  const { categoria, pagina } = await searchParams
  const page = parsePage(pagina)
  if (page === null) notFound()
  const payload = await getPayload({ config: configPromise })
  const categories = await payload.find({
    collection: 'categories',
    depth: 0,
    limit: 100,
    sort: 'title',
    select: { title: true, slug: true, showInPortfolioFilter: true },
  })
  const visibleCategories = categories.docs.filter((item) => item.showInPortfolioFilter !== false)
  let category = categoria ? categories.docs.find((item) => item.slug === categoria) : undefined
  if (categoria && !category) {
    const result = await payload.find({
      collection: 'categories',
      depth: 0,
      limit: 1,
      overrideAccess: false,
      where: { slug: { equals: categoria } },
    })
    category = result.docs[0]
  }
  const works = await payload.find({
    collection: 'works',
    depth: 1,
    limit: PAGE_SIZE,
    page,
    sort: '-publishedAt,-id',
    select: { title: true, slug: true, heroImage: true, publishedAt: true, categories: true },
    where: {
      and: [
        { _status: { equals: 'published' } },
        ...(category ? [{ categories: { equals: category.id } }] : []),
      ],
    },
  })
  if (page > 1 && page > works.totalPages) notFound()

  const pageHref = (target: number) => {
    const query = new URLSearchParams()
    if (category) query.set('categoria', category.slug)
    if (target > 1) query.set('pagina', String(target))
    const suffix = query.toString()
    return `/portfolio${suffix ? `?${suffix}` : ''}`
  }

  return (
    <main className="archive site-shell">
      <header className="archive__header">
        <h1>Portfolio de creaciones</h1>
        {category && <p>Categoría: {category.title}</p>}
        <p>{works.totalDocs} creaciones ordenadas de la más reciente a la primera.</p>
      </header>
      <div className="archive__filters">
        <p className="archive__filter-label">Buscar por categoría</p>
        <nav aria-label="Filtrar por categoría" className="category-list">
          <Link aria-current={!category ? 'page' : undefined} href="/portfolio">
            Todo
          </Link>
          {visibleCategories.map((item) => (
            <Link
              aria-current={item.id === category?.id ? 'page' : undefined}
              key={item.id}
              href={`/portfolio?categoria=${encodeURIComponent(item.slug)}`}
            >
              {item.title}
            </Link>
          ))}
        </nav>
        <RandomWorkButton />
        <FlowerSprig className="archive__flowers" />
      </div>
      <WorksInfiniteArchive
        key={`${category?.slug ?? 'all'}:${page}`}
        category={category?.slug}
        initialDocs={works.docs}
        initialHasNextPage={works.hasNextPage}
        initialNextPage={works.hasNextPage ? page + 1 : null}
      />
      {(page > 1 || works.hasNextPage) && (
        <nav aria-label="Páginas del portfolio">
          {page > 1 && <Link href={pageHref(page - 1)}>Página anterior</Link>}{' '}
          {works.hasNextPage && <Link href={pageHref(page + 1)}>Página siguiente</Link>}
        </nav>
      )}
      <RSSBanner />
    </main>
  )
}
