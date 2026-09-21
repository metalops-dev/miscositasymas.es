import Link from 'next/link'

import { RandomWorkButton } from '@/components/RandomWorkButton'
import { RSSBanner } from '@/components/RSSBanner'
import { WorksInfiniteArchive } from '@/components/WorksInfiniteArchive'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

const PAGE_SIZE = 12
const HIDDEN_CATEGORY_SLUGS = new Set(['sin-categoria', 'uncategorized'])

export default async function WorksArchive({ searchParams }: { searchParams: Promise<{ categoria?: string; pagina?: string }> }) {
  const { categoria, pagina } = await searchParams
  const payload = await getPayload({ config: configPromise })
  const page = Math.max(1, Number(pagina) || 1)
  const categories = await payload.find({ collection: 'categories', depth: 0, limit: 100, sort: 'title', select: { title: true, slug: true } })
  const visibleCategories = categories.docs.filter((item) => !HIDDEN_CATEGORY_SLUGS.has(item.slug))
  const category = categoria ? visibleCategories.find((item) => item.slug === categoria) : undefined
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
  return (
    <main className="archive site-shell">
      <header className="archive__header">
        <p className="eyebrow">Archivo completo</p>
        <h1>{category ? category.title : 'Todas las obras'}</h1>
        <p>{works.totalDocs} creaciones ordenadas de la más reciente a la primera.</p>
      </header>
      <nav aria-label="Filtrar por categoría" className="category-list">
        <Link aria-current={!category ? 'page' : undefined} href="/obras">Todo</Link>
        {visibleCategories.map((item) => <Link aria-current={item.id === category?.id ? 'page' : undefined} key={item.id} href={`/obras?categoria=${encodeURIComponent(item.slug)}`}>{item.title}</Link>)}
      </nav>
      <RandomWorkButton />
      <div className="stitched-divider" aria-hidden="true" />
      <WorksInfiniteArchive
        key={category?.slug ?? 'all'}
        category={category?.slug}
        initialDocs={works.docs}
        initialHasNextPage={works.hasNextPage}
        initialNextPage={works.hasNextPage ? page + 1 : null}
      />
      <RSSBanner />
    </main>
  )
}
