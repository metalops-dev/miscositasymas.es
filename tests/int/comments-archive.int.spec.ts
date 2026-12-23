import { expect, test } from 'vitest'
import { Comments } from '@/collections/Comments'

test('preserves archived comments as hidden, authenticated read-only data', async () => {
  expect(Comments.admin?.hidden).toBe(true)
  const access = Comments.access!
  const args = { req: { user: { id: 1 } } } as never
  expect(await access.read!(args)).toBe(true)
  expect(await access.read!({ req: { user: null } } as never)).toBe(false)
  for (const operation of ['create', 'update', 'delete'] as const) {
    expect(await access[operation]!(args)).toBe(false)
  }
})
