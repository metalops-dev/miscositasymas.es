import { randomUUID } from 'node:crypto'
import { getPayload } from 'payload'
import config from '../../src/payload.config.js'
import type { Work } from '../../src/payload-types'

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

/** Seeds a published work so archive pages render at least one card. */
export async function seedTestWork() {
  const payload = await getPayload({ config })
  const slug = `e2e-work-${randomUUID()}`
  const created = await payload.create({
    collection: 'works',
    context: { disableRevalidate: true },
    data: {
      title: 'Creación de prueba',
      slug,
      publishedAt: new Date().toISOString(),
      _status: 'published',
      content,
    },
  })

  return { id: created.id, slug }
}

/** Cleans up only the work created by this worker. */
export async function cleanupTestWork(work: { id: number; slug: string }): Promise<void> {
  const payload = await getPayload({ config })

  await payload.delete({
    collection: 'works',
    context: { disableRevalidate: true },
    where: { and: [{ id: { equals: work.id } }, { slug: { equals: work.slug } }] },
  })
}
