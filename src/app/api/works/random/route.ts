import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import type { Where } from 'payload'

import configPromise from '@payload-config'

export async function GET(request: NextRequest) {
  const payload = await getPayload({ config: configPromise })
  const where: Where =
    request.nextUrl.searchParams.get('patron') === '1'
      ? {
          and: [{ _status: { equals: 'published' } }, { 'patternLinks.url': { exists: true } }],
        }
      : { _status: { equals: 'published' } }
  const count = await payload.count({ collection: 'works', where })
  const page = Math.floor(Math.random() * Math.max(1, count.totalDocs)) + 1
  const result = await payload.find({
    collection: 'works',
    depth: 0,
    limit: 1,
    page,
    sort: 'id',
    select: { slug: true },
    where,
  })
  return NextResponse.json({ slug: result.docs[0]?.slug ?? null })
}
