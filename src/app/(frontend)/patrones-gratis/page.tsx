import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

import { PatternsInfiniteArchive } from '@/components/PatternsInfiniteArchive'
import { DecorativeSticker, ScrapbookNote } from '@/components/scrapbook'
import { RandomWorkButton } from '@/components/RandomWorkButton'
import { WorkArchiveFilters } from '@/components/WorkArchiveFilters'
import { getPatternWorks } from '@/utilities/getPatternWorks'
import { parsePage } from '@/utilities/parsePage'
import { normalizeWorkSearch } from '@/utilities/workArchiveSearch'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export const dynamic = 'force-dynamic'

const title = 'Patrones gratis de crochet y amigurumi'
const description = 'Descubre creaciones y patrones gratis de crochet y amigurumi.'
type Params = {
  pagina?: string | string[]
  categoria?: string
  q?: string | string[]
  patron?: string | string[]
}

const isPatternOnly = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) === '1'

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }) {
  const { pagina, categoria, q, patron } = await searchParams
  const page = parsePage(pagina)
  const filtered = Boolean(categoria || normalizeWorkSearch(q) || isPatternOnly(patron))
  const canonical =
    !filtered && page && page > 1 ? `/patrones-gratis/?pagina=${page}` : '/patrones-gratis/'
  const pageTitle = page && page > 1 ? `${title} - página ${page}` : title
  return {
    title: pageTitle,
    description,
    alternates: { canonical },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
    openGraph: mergeOpenGraph({
      title: `${pageTitle} | miscositasymas`,
      description,
      url: canonical,
    }),
  }
}

export default async function PatternsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { pagina, categoria, q, patron } = await searchParams
  const page = parsePage(pagina)
  if (page === null) notFound()
  const search = normalizeWorkSearch(q)
  const patternOnly = isPatternOnly(patron)
  const categorySlug = typeof categoria === 'string' ? categoria : ''
  const payload = await getPayload({ config: configPromise })
  const categoryResult = await payload.find({
    collection: 'categories',
    depth: 0,
    limit: 100,
    sort: 'title',
    select: { title: true, slug: true, showInPortfolioFilter: true },
    overrideAccess: false,
  })
  let category = categorySlug
    ? categoryResult.docs.find((item) => item.slug === categorySlug)
    : undefined
  if (categorySlug && !category) {
    const result = await payload.find({
      collection: 'categories',
      depth: 0,
      limit: 1,
      overrideAccess: false,
      where: { slug: { equals: categorySlug } },
    })
    category = result.docs[0]
    if (!category) notFound()
  }
  const works = await getPatternWorks(page, categorySlug, search, patternOnly)
  if (!works || (page > 1 && page > works.totalPages)) notFound()
  const pageHref = (target: number) => {
    const params = new URLSearchParams()
    if (categorySlug) params.set('categoria', categorySlug)
    if (search) params.set('q', search)
    if (patternOnly) params.set('patron', '1')
    if (target > 1) params.set('pagina', String(target))
    const suffix = params.toString()
    return `/patrones-gratis${suffix ? `?${suffix}` : ''}`
  }

  return (
    <main className="archive patterns-page site-shell">
      <header className="archive__header archive-hero patterns-hero">
        <div className="archive-hero__copy">
          <h1>Patrones gratis</h1>
          <ScrapbookNote className="archive__note">
            <p className="post-it-note__caption">
              para tejer a tu ritmo <span aria-hidden="true">♡</span>
            </p>
            <p className="post-it-note__text">
              Un rinconcito lleno de ideas para dar vida a tus propias cositas. Encuentra tu próximo
              proyecto y ¡manos al ovillo!
            </p>
            <p className="archive__meta">
              {works.totalDocs ?? works.docs.length}{' '}
              {(works.totalDocs ?? works.docs.length) === 1 ? 'creación' : 'creaciones'} con patrón
              {category ? ` · Categoría: ${category.title}` : ''}
            </p>
            <DecorativeSticker
              className="archive-hero__flower"
              src="/images/crochet-flower-pink.webp"
              width={480}
              height={343}
            />
          </ScrapbookNote>
        </div>
        <DecorativeSticker
          className="archive-hero__art"
          src="/images/pattern-notebook.webp"
          width={1200}
          height={800}
          priority
        />
      </header>
      <div className="archive__filters patterns-filters">
        <WorkArchiveFilters
          key={`${categorySlug}:${search}:${patternOnly}`}
          categories={categoryResult.docs.filter((item) => item.showInPortfolioFilter !== false)}
          category={category}
          search={search}
          basePath="/patrones-gratis"
          heading="¿Qué tejemos hoy?"
          placeholder="Busca tu próximo proyecto..."
          patternOnly={patternOnly}
          showPatternFilter
        />
        <RandomWorkButton
          label="Sorpréndeme con un patrón"
          loadingLabel="Buscando un patrón…"
          errorLabel="No se ha podido encontrar un patrón. Inténtalo de nuevo."
          patternOnly
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="archive__flowers"
          src="/images/flower-doodle.svg"
          alt=""
          aria-hidden="true"
          width={120}
          height={120}
          loading="lazy"
          decoding="async"
        />
      </div>
      <PatternsInfiniteArchive
        key={`${categorySlug}:${search}:${patternOnly}:${page}`}
        initialDocs={works.docs}
        initialNextPage={works.hasNextPage ? page + 1 : null}
        category={categorySlug}
        search={search}
        patternOnly={patternOnly}
      />
      <aside className="archive__crosslink">
        <p>¿Buscas más inspiración?</p>
        <Link href="/portfolio">Explora todas mis creaciones →</Link>
      </aside>
      {(page > 1 || works.hasNextPage) && (
        <nav aria-label="Páginas de patrones gratis">
          {page > 1 && (
            <Link href={pageHref(page - 1)} rel="prev">
              Página anterior
            </Link>
          )}{' '}
          {works.hasNextPage && (
            <Link href={pageHref(page + 1)} rel="next">
              Página siguiente
            </Link>
          )}
        </nav>
      )}
    </main>
  )
}
