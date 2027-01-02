import { getPayload } from 'payload'
import type { Where } from 'payload'
import configPromise from '@payload-config'
import { cachedQuery } from '@/utilities/dataCache'
import { workMatchesSearch } from '@/utilities/workArchiveSearch'

async function getPatternWorksUncached(
  page: number,
  categorySlug = '',
  search = '',
  patternOnly = false,
) {
  const payload = await getPayload({ config: configPromise })
  const categories = categorySlug
    ? await payload.find({
        collection: 'categories',
        where: { slug: { equals: categorySlug } },
        limit: 1,
        depth: 0,
        overrideAccess: false,
      })
    : null
  const categoryId = categories?.docs[0]?.id
  if (categorySlug && categoryId == null) return null
  const tags = await payload.find({
    collection: 'tags',
    where: { slug: { equals: 'patrones-gratis' } },
    limit: 1,
    depth: 0,
  })
  const tagId = tags.docs[0]?.id
  const where = (query: string): Where => ({
    and: [
      { _status: { equals: 'published' } },
      {
        or: [
          { 'patternLinks.url': { exists: true } },
          ...(tagId != null ? [{ tags: { equals: tagId } }] : []),
        ],
      },
      ...(patternOnly ? [{ 'patternLinks.url': { exists: true } }] : []),
      ...(categoryId != null ? [{ categories: { equals: categoryId } }] : []),
      ...(query ? [{ title: { like: query } }] : []),
    ],
  })
  const select = {
    title: true,
    slug: true,
    heroImage: true,
    patternLinks: true,
    categories: true,
    tags: true,
    publishedAt: true,
  } as const
  const result = await payload.find({
    collection: 'works',
    depth: 1,
    limit: 12,
    page,
    sort: '-publishedAt,-id',
    select,
    where: where(search),
  })
  if (!search || result.totalDocs !== 0) return result
  const candidates = await payload.find({
    collection: 'works',
    depth: 1,
    limit: 500,
    page: 1,
    sort: '-publishedAt,-id',
    select,
    where: where(''),
  })
  const matched = candidates.docs.filter((work) => workMatchesSearch(work, search))
  const start = (page - 1) * 12
  return {
    ...result,
    docs: matched.slice(start, start + 12),
    totalDocs: matched.length,
    totalPages: Math.max(1, Math.ceil(matched.length / 12)),
    hasNextPage: start + 12 < matched.length,
  }
}

export const getPatternWorks = cachedQuery(getPatternWorksUncached, ['pattern-works'], {
  tags: ['works', 'categories', 'tags'],
  revalidate: 300,
})
