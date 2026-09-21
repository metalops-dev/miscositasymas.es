import { unstable_cache } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

import configPromise from '@payload-config'

const BATCH_SIZE = 12
const cardSelect = {
  title: true,
  slug: true,
  heroImage: true,
  publishedAt: true,
  categories: true,
} as const

async function getBatch(categorySlug: string, page: number) {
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

  const getCachedBatch = unstable_cache(
    async (cachedCategoryID?: number) => {
      return payload.find({
        collection: 'works',
        depth: 1,
        limit: BATCH_SIZE,
        page,
        select: cardSelect,
        sort: '-publishedAt,-id',
        where: {
          and: [
            { _status: { equals: 'published' } },
            ...(cachedCategoryID ? [{ categories: { equals: cachedCategoryID } }] : []),
          ],
        },
      })
    },
    ['works-archive-v4', categorySlug || 'all', String(page)],
    { revalidate: 300, tags: ['works'] },
  )

  return getCachedBatch(categoryID)
}

export async function GET(request: NextRequest) {
  const page = Math.max(1, Number(request.nextUrl.searchParams.get('page')) || 1)
  const category = request.nextUrl.searchParams.get('categoria') || ''
  const result = await getBatch(category, page)

  return NextResponse.json(
    {
      docs: result.docs,
      hasNextPage: result.hasNextPage,
      nextPage: result.hasNextPage ? page + 1 : null,
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400',
      },
    },
  )
}
