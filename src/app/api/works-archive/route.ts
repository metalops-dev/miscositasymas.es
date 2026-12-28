import { unstable_cache } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

import configPromise from '@payload-config'
import { parsePage } from '@/utilities/parsePage'
import { normalizeWorkSearch, workArchiveWhere } from '@/utilities/workArchiveSearch'

const BATCH_SIZE = 12
const cardSelect = {
  title: true,
  slug: true,
  heroImage: true,
  publishedAt: true,
  categories: true,
} as const

async function getBatch(categorySlug: string, page: number, search: string) {
  const payload = await getPayload({ config: configPromise })
  const categories = categorySlug
    ? await payload.find({
        collection: 'categories',
        depth: 0,
        limit: 1,
        where: { slug: { equals: categorySlug } },
      })
    : null
  const categoryID = categories?.docs[0]?.id

  const findBatch = async (cachedCategoryID?: number) =>
    payload.find({
      collection: 'works',
      depth: 1,
      limit: BATCH_SIZE,
      page,
      select: cardSelect,
      sort: '-publishedAt,-id',
      where: workArchiveWhere(cachedCategoryID, search),
    })
  if (search) return findBatch(categoryID)

  const getCachedBatch = unstable_cache(
    findBatch,
    ['works-archive-v4', categorySlug || 'all', String(page)],
    { revalidate: 300, tags: ['works'] },
  )

  const result = await getCachedBatch(categoryID)
  return page > 1 && page > result.totalPages ? findBatch(categoryID) : result
}

export async function GET(request: NextRequest) {
  const values = request.nextUrl.searchParams.getAll('page')
  const page = parsePage(values.length > 1 ? values : values[0])
  if (page === null) return NextResponse.json({ error: 'Invalid page' }, { status: 400 })
  const category = request.nextUrl.searchParams.get('categoria') || ''
  const search = normalizeWorkSearch(request.nextUrl.searchParams.get('q') ?? undefined)
  const result = await getBatch(category, page, search)
  if (page > 1 && page > result.totalPages) {
    return NextResponse.json({ error: 'Page not found' }, { status: 404 })
  }

  return NextResponse.json(
    {
      docs: result.docs,
      hasNextPage: result.hasNextPage,
      nextPage: result.hasNextPage ? page + 1 : null,
    },
    {
      headers: {
        'Cache-Control': search ? 'no-store' : 'public, s-maxage=300, stale-while-revalidate=86400',
      },
    },
  )
}
