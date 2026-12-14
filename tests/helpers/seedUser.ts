import { randomUUID } from 'node:crypto'
import { getPayload } from 'payload'
import config from '../../src/payload.config.js'

/** Seeds a unique test user for an e2e admin test worker. */
export async function seedTestUser() {
  const payload = await getPayload({ config })
  const user = {
    email: `e2e-${randomUUID()}@example.com`,
    password: randomUUID(),
  }
  const created = await payload.create({ collection: 'users', data: user })

  return { ...user, id: created.id }
}

/** Cleans up only the user created by this worker. */
export async function cleanupTestUser(user: { id: number; email: string }): Promise<void> {
  const payload = await getPayload({ config })

  await payload.delete({
    collection: 'users',
    where: { and: [{ id: { equals: user.id } }, { email: { equals: user.email } }] },
  })
}
