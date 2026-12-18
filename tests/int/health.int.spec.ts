import { beforeEach, describe, expect, it, vi } from 'vitest'

const { find, getPayload } = vi.hoisted(() => ({ find: vi.fn(), getPayload: vi.fn() }))
vi.mock('payload', () => ({ getPayload }))
vi.mock('@payload-config', () => ({ default: {} }))

import { GET } from '@/app/(payload)/api/health/route'

describe('health endpoint', () => {
  beforeEach(() => {
    find.mockReset().mockResolvedValue({ docs: [] })
    getPayload.mockReset().mockResolvedValue({ find })
  })

  it('checks both media and posts', async () => {
    const response = await GET()
    expect(response.status).toBe(200)
    expect(find).toHaveBeenCalledWith({ collection: 'media', depth: 0, limit: 1 })
    expect(find).toHaveBeenCalledWith({ collection: 'posts', depth: 0, limit: 1 })
  })

  it('reports database failures without exposing details', async () => {
    find.mockRejectedValue(new Error('database secret'))
    const response = await GET()
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({ status: 'unhealthy' })
  })
})
