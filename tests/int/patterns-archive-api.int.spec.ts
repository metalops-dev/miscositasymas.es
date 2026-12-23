import { expect, test, vi } from 'vitest'
import { NextRequest } from 'next/server'

const { getPatternWorks } = vi.hoisted(() => ({ getPatternWorks: vi.fn() }))
vi.mock('@/utilities/getPatternWorks', () => ({ getPatternWorks }))
import { GET } from '@/app/api/patterns-archive/route'

test('validates page numbers and returns the next batch', async () => {
  expect((await GET(new NextRequest('http://localhost/api/patterns-archive?page=0'))).status).toBe(
    400,
  )
  expect(
    (await GET(new NextRequest('http://localhost/api/patterns-archive?page=1&page=2'))).status,
  ).toBe(400)
  getPatternWorks.mockResolvedValueOnce({ docs: [{ id: 1 }], totalPages: 3, hasNextPage: true })
  const result = await GET(new NextRequest('http://localhost/api/patterns-archive?page=2'))
  expect(await result.json()).toEqual({ docs: [{ id: 1 }], nextPage: 3 })
  getPatternWorks.mockResolvedValueOnce({ docs: [], totalPages: 3, hasNextPage: false })
  expect((await GET(new NextRequest('http://localhost/api/patterns-archive?page=4'))).status).toBe(
    404,
  )
})
