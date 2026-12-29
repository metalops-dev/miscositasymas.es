import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

import configPromise from '@payload-config'

export async function GET() {
  const payload = await getPayload({ config: configPromise })
  const count = await payload.count({
    collection: 'works',
    where: { _status: { equals: 'published' } },
  })
  const page = Math.floor(Math.random() * Math.max(1, count.totalDocs)) + 1
  const result = await payload.find({
    collection: 'works',
    depth: 0,
    limit: 1,
    page,
    sort: 'id',
    select: { slug: true },
    where: { _status: { equals: 'published' } },
  })
  return NextResponse.json({ slug: result.docs[0]?.slug ?? null })
}
