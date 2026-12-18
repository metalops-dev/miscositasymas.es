import { expect, test, vi } from 'vitest'
import { NextRequest } from 'next/server'

const { find, cache } = vi.hoisted(() => ({ find: vi.fn(), cache: new Map<string, unknown>() }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/cache', () => ({
  unstable_cache:
    (fn: (...args: unknown[]) => Promise<unknown>, keys: string[]) =>
    async (...args: unknown[]) => {
      const key = JSON.stringify([keys, args])
      if (!cache.has(key)) cache.set(key, await fn(...args))
      return cache.get(key)
    },
}))

import { GET } from '@/app/api/works-archive/route'

test('rechecks a cached out-of-range page so a retry can recover', async () => {
  const stale = { docs: [], totalPages: 1, hasNextPage: false }
  const fresh = {
    docs: [{ id: 2, title: 'Nueva', slug: 'nueva' }],
    totalPages: 2,
    hasNextPage: false,
  }
  find.mockResolvedValueOnce(stale).mockResolvedValueOnce(stale).mockResolvedValueOnce(fresh)
  const request = () => new NextRequest('http://localhost/api/works-archive?page=2')

  expect((await GET(request())).status).toBe(404)
  const response = await GET(request())
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ docs: fresh.docs, hasNextPage: false, nextPage: null })
  expect(response.headers.get('Cache-Control')).toBe(
    'public, s-maxage=300, stale-while-revalidate=86400',
  )
  expect(find).toHaveBeenCalledTimes(3)
  for (const [query] of find.mock.calls) {
    expect(query.where.and).toContainEqual({ _status: { equals: 'published' } })
  }
})
