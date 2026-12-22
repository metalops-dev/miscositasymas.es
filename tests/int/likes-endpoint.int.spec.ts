import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PayloadRequest } from 'payload'
import { likesEndpoint } from '../../src/endpoints/likes'

function request(
  method: 'GET' | 'POST',
  query = 'collection=posts&id=1',
  cookie?: string,
  origin = 'https://example.com',
) {
  const records = new Set<string>()
  const queryDB = vi.fn(async (sql: string, params: string[] = []) => {
    if (sql.startsWith('SELECT id FROM')) return { rowCount: params[0] === '1' ? 1 : 0, rows: [] }
    if (sql.startsWith('DELETE FROM'))
      return { rowCount: records.delete(params[1]) ? 1 : 0, rows: [] }
    if (sql.startsWith('INSERT INTO')) {
      records.add(params[1])
      return { rowCount: 1, rows: [] }
    }
    if (sql.startsWith('SELECT count'))
      return {
        rowCount: params[0] === '1' ? 1 : 0,
        rows: [{ count: records.size, liked: records.has(params[1]) }],
      }
    return { rows: [], rowCount: 0 }
  })
  const release = vi.fn()
  const req = {
    url: `https://example.com/api/likes?${query}`,
    method,
    headers: new Headers({ origin, ...(cookie ? { cookie } : {}) }),
    payload: { db: { pool: { connect: async () => ({ query: queryDB, release }) } } },
  } as unknown as PayloadRequest
  return { req, queryDB, release }
}

const handler = likesEndpoint[0].handler

describe('likes endpoint', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://example.com')
  })
  it('toggles one browser like with a row lock and returns the new total', async () => {
    const { req, queryDB, release } = request('POST')
    const first = await handler(req)
    expect(await first.json()).toEqual({ count: 1, liked: true })
    const cookie = first.headers.get('set-cookie')!.split(';')[0]
    expect(first.headers.get('set-cookie')).toContain('HttpOnly')
    req.headers.set('cookie', cookie)
    const second = await handler(req)
    expect(await second.json()).toEqual({ count: 0, liked: false })
    expect(
      queryDB.mock.calls.some(([sql]) => sql.includes("_status = 'published' FOR UPDATE")),
    ).toBe(true)
    expect(queryDB).toHaveBeenCalledWith("SET LOCAL lock_timeout = '3s'")
    expect(release).toHaveBeenCalledTimes(2)
  })

  it('rejects cross-origin writes and invalid IDs before connecting', async () => {
    const crossOrigin = request('POST', undefined, undefined, 'https://evil.example')
    expect((await handler(crossOrigin.req)).status).toBe(403)
    const invalid = request('GET', 'collection=works&id=1%3Bdrop')
    expect((await handler(invalid.req)).status).toBe(400)
    expect(crossOrigin.queryDB).not.toHaveBeenCalled()
  })

  it('reads without taking a write lock', async () => {
    const { req, queryDB } = request('GET')
    expect(await (await handler(req)).json()).toEqual({ count: 0, liked: false })
    expect(queryDB.mock.calls.some(([sql]) => sql.includes('FOR UPDATE') || sql === 'BEGIN')).toBe(
      false,
    )
  })

  it('accepts the configured public origin behind a reverse proxy', async () => {
    const { req } = request('POST')
    Object.defineProperty(req, 'url', {
      value: 'http://internal:3000/api/likes?collection=posts&id=1',
    })
    const response = await handler(req)
    expect(response.status).toBe(200)
    expect(response.headers.get('set-cookie')).toContain('Secure')
  })

  it('does not expose or mutate an unpublished or missing item', async () => {
    const { req, queryDB } = request('POST', 'collection=works&id=2')
    expect((await handler(req)).status).toBe(404)
    expect(queryDB.mock.calls.some(([sql]) => sql.startsWith('INSERT'))).toBe(false)
    expect(queryDB).toHaveBeenCalledWith('ROLLBACK')
  })
})
