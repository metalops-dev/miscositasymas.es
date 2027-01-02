import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { DecorativeSticker, ScrapbookNote } from '@/components/scrapbook'
import { RandomWorkButton } from '@/components/RandomWorkButton'
import { RSSBanner } from '@/components/RSSBanner'
import { WorksInfiniteArchive } from '@/components/WorksInfiniteArchive'
import { WorkArchiveFilters } from '@/components/WorkArchiveFilters'
import { parsePage } from '@/utilities/parsePage'
import {
  normalizeWorkSearch,
  workArchiveWhere,
  workMatchesSearch,
} from '@/utilities/workArchiveSearch'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cachedQuery } from '@/utilities/dataCache'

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
  searchParams: Promise<{ categoria?: string; pagina?: string | string[]; q?: string | string[] }>
}) {
  const { categoria, pagina, q } = await searchParams
  if (normalizeWorkSearch(q)) {
    return {
      ...metadata,
      alternates: { canonical: '/portfolio/' },
      robots: { index: false, follow: true },
    }
  }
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

const getPortfolioCategories = cachedQuery(
  async () => {
    const payload = await getPayload({ config: configPromise })
    return payload.find({
      collection: 'categories',
      depth: 0,
      limit: 100,
      sort: 'title',
      select: { title: true, slug: true, showInPortfolioFilter: true },
    })
  },
  ['portfolio-categories'],
  { tags: ['categories'], revalidate: 300 },
)

const getPortfolioWorks = cachedQuery(
  async (categoryId: number | null, search: string, page: number) => {
    const payload = await getPayload({ config: configPromise })
    const select = {
      title: true,
      slug: true,
      heroImage: true,
      publishedAt: true,
      categories: true,
      tags: true,
    } as const
    let works = await payload.find({
      collection: 'works',
      depth: 1,
      limit: PAGE_SIZE,
      page,
      sort: '-publishedAt,-id',
      select,
      where: workArchiveWhere(categoryId ?? undefined, search),
    })
    if (search && works.totalDocs === 0) {
      const candidates = await payload.find({
        collection: 'works',
        depth: 1,
        limit: 500,
        page: 1,
        sort: '-publishedAt,-id',
        select,
        where: workArchiveWhere(categoryId ?? undefined, ''),
      })
      const matched = candidates.docs.filter((work) => workMatchesSearch(work, search))
      const start = (page - 1) * PAGE_SIZE
      works = {
        ...works,
        docs: matched.slice(start, start + PAGE_SIZE),
        totalDocs: matched.length,
        totalPages: Math.max(1, Math.ceil(matched.length / PAGE_SIZE)),
        hasNextPage: start + PAGE_SIZE < matched.length,
      }
    }
    return works
  },
  ['portfolio-works'],
  { tags: ['works'], revalidate: 300 },
)

export default async function WorksArchive({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; pagina?: string | string[]; q?: string | string[] }>
}) {
  const { categoria, pagina, q } = await searchParams
  const search = normalizeWorkSearch(q)
  const page = parsePage(pagina)
  if (page === null) notFound()
  const payload = await getPayload({ config: configPromise })
  const categories = await getPortfolioCategories()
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
  let works = await getPortfolioWorks(category?.id ?? null, search, page)
  if (page > 1 && page > works.totalPages) notFound()

  const archiveHref = (categorySlug?: string, target = 1, queryText = search) => {
    const query = new URLSearchParams()
    if (categorySlug) query.set('categoria', categorySlug)
    if (queryText) query.set('q', queryText)
    if (target > 1) query.set('pagina', String(target))
    const suffix = query.toString()
    return `/portfolio${suffix ? `?${suffix}` : ''}`
  }

  return (
    <main className="archive portfolio-page site-shell">
      <header className="archive__header archive-hero portfolio-hero">
        <div className="archive-hero__copy">
          <h1>Portfolio de creaciones</h1>
          <ScrapbookNote className="archive__note">
            <p className="post-it-note__caption">guardado con cariño</p>
            <p className="post-it-note__text">
              Mi pequeño álbum de creaciones, recuerdos y muchas horas entre ovillos. Cada puntada
              tiene su historia ♡
            </p>
            <p className="archive__meta">
              {works.totalDocs ?? works.docs.length}{' '}
              {(works.totalDocs ?? works.docs.length) === 1 ? 'creación' : 'creaciones'}
              {search ? ` para «${search}»` : ''}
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
        <div className="archive-hero__art portfolio-hero__art" aria-hidden="true">
          <DecorativeSticker
            className="portfolio-hero__plant"
            src="/images/hanging-plant.webp"
            width={573}
            height={991}
            priority
          />
          <DecorativeSticker
            className="portfolio-hero__cat"
            src="/images/tabby-cat.webp"
            width={567}
            height={307}
            priority
          />
          <DecorativeSticker
            className="portfolio-hero__cup"
            src="/images/craft-cup.webp"
            width={381}
            height={441}
          />
          <DecorativeSticker
            className="portfolio-hero__yarn"
            src="/images/category-materials.webp"
            width={512}
            height={512}
          />
        </div>
      </header>
      <div className="archive__filters">
        <WorkArchiveFilters
          key={`${category?.slug ?? 'all'}:${search}`}
          categories={visibleCategories}
          category={category}
          search={search}
        />
        <RandomWorkButton />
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
      <WorksInfiniteArchive
        key={`${category?.slug ?? 'all'}:${search}:${page}`}
        category={category?.slug}
        search={search}
        initialDocs={works.docs}
        initialHasNextPage={works.hasNextPage}
        initialNextPage={works.hasNextPage ? page + 1 : null}
      />
      <aside className="archive__crosslink">
        <p>¿Te gustaría hacer algo parecido?</p>
        <Link href="/patrones-gratis">Descubre los patrones gratis →</Link>
      </aside>
      {(page > 1 || works.hasNextPage) && (
        <nav aria-label="Páginas del portfolio">
          {page > 1 && <Link href={archiveHref(category?.slug, page - 1)}>Página anterior</Link>}{' '}
          {works.hasNextPage && (
            <Link href={archiveHref(category?.slug, page + 1)}>Página siguiente</Link>
          )}
        </nav>
      )}
      <RSSBanner />
    </main>
  )
}
