import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Payload } from 'payload'
import type { Work } from '@/payload-types'

vi.mock('next/cache.js', () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }))

const databaseURL = process.env.SCHEDULING_TEST_DATABASE_URL
const content: Work['content'] = {
  root: {
    type: 'root',
    children: [
      { type: 'paragraph', version: 1, children: [{ type: 'text', version: 1, text: 'Example' }] },
    ],
    direction: null,
    format: '',
    indent: 0,
    version: 1,
  },
}

describe.skipIf(!databaseURL)('scheduled publishing (isolated database)', () => {
  let payload: Payload
  let userId: number

  beforeAll(async () => {
    process.env.DATABASE_URL = databaseURL!
    process.env.PAYLOAD_SECRET ||= 'scheduling-test-secret'
    const [{ getPayload }, { default: config }] = await Promise.all([
      import('payload'),
      import('@/payload.config'),
    ])
    payload = await getPayload({ config })
    const user = await payload.create({
      collection: 'users',
      data: { email: 'editor@example.com', password: 'test-password' },
    })
    userId = user.id
  }, 60_000)

  afterAll(async () => {
    await payload?.destroy()
  })

  for (const collection of ['posts', 'works'] as const) {
    it(`publishes and unpublishes a scheduled ${collection} draft`, async () => {
      const draft = await payload.create({
        collection,
        draft: true,
        data: {
          title: `Scheduled ${collection}`,
          slug: `scheduled-${collection}`,
          content,
          _status: 'draft',
        },
      })
      const job = await payload.jobs.queue({
        task: 'schedulePublish',
        input: {
          type: 'publish',
          doc: { relationTo: collection, value: draft.id },
          user: { relationTo: 'users', value: userId },
        },
        waitUntil: new Date(Date.now() + 60_000),
      })
      await payload.jobs.run()
      expect(
        (
          await payload.find({
            collection,
            overrideAccess: false,
            where: { id: { equals: draft.id } },
          })
        ).docs,
      ).toHaveLength(0)
      await payload.update({
        collection: 'payload-jobs',
        id: job.id,
        data: { waitUntil: new Date(Date.now() - 1000).toISOString() },
      })
      await payload.jobs.run()
      const published = await payload.find({
        collection,
        overrideAccess: false,
        where: { id: { equals: draft.id } },
      })
      expect(published.docs).toHaveLength(1)
      expect(published.docs[0].publishedAt).toBeTruthy()
      await payload.update({
        collection,
        id: draft.id,
        draft: true,
        data: { title: 'Updated draft' },
      })
      expect(
        (
          await payload.find({
            collection,
            overrideAccess: false,
            where: { id: { equals: draft.id } },
          })
        ).docs[0].title,
      ).toBe(`Scheduled ${collection}`)
      await payload.jobs.queue({
        task: 'schedulePublish',
        input: {
          type: 'publish',
          doc: { relationTo: collection, value: draft.id },
          user: { relationTo: 'users', value: userId },
        },
      })
      await payload.jobs.run()
      expect(
        (
          await payload.find({
            collection,
            overrideAccess: false,
            where: { id: { equals: draft.id } },
          })
        ).docs[0].title,
      ).toBe('Updated draft')
      await payload.jobs.queue({
        task: 'schedulePublish',
        input: {
          type: 'unpublish',
          doc: { relationTo: collection, value: draft.id },
          user: { relationTo: 'users', value: userId },
        },
      })
      await payload.jobs.run()
      expect(
        (
          await payload.find({
            collection,
            overrideAccess: false,
            where: { id: { equals: draft.id } },
          })
        ).docs,
      ).toHaveLength(0)
    }, 30_000)
  }
})
