import { getPayload } from 'payload'
import configPromise from '@payload-config'

export async function getPatternWorks(page: number, categorySlug = '', search = '') {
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
  return payload.find({
    collection: 'works',
    depth: 1,
    limit: 12,
    page,
    sort: '-publishedAt,-id',
    select: {
      title: true,
      slug: true,
      heroImage: true,
      patternLinks: true,
      categories: true,
      publishedAt: true,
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
        ...(categoryId != null ? [{ categories: { equals: categoryId } }] : []),
        ...(search ? [{ title: { like: search } }] : []),
      ],
    },
  })
}
