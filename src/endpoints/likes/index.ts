import { createHash, randomBytes } from 'node:crypto'
import type { Endpoint, PayloadRequest } from 'payload'

const cookieName = 'browser_like_id'

async function handleLikes(req: PayloadRequest): Promise<Response> {
  const url = new URL(req.url || '')
  const collection = url.searchParams.get('collection')
  const rawID = url.searchParams.get('id')
  if (
    (collection !== 'posts' && collection !== 'works') ||
    !rawID ||
    !/^[1-9]\d*$/.test(rawID) ||
    Number(rawID) > 2147483647
  ) {
    return Response.json({ error: 'Invalid item' }, { status: 400 })
  }
  const publicOrigin = process.env.NEXT_PUBLIC_SERVER_URL
    ? new URL(process.env.NEXT_PUBLIC_SERVER_URL).origin
    : url.origin
  if (req.method === 'POST' && req.headers.get('origin') !== publicOrigin) {
    return Response.json({ error: 'Invalid origin' }, { status: 403 })
  }
  const existing = req.headers
    .get('cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1)
  const token =
    existing && /^[a-f0-9]{64}$/.test(existing) ? existing : randomBytes(32).toString('hex')
  const browser = createHash('sha256').update(token).digest('hex')
  const column = collection === 'posts' ? 'post_id' : 'work_id'
  const headers = new Headers({ 'Cache-Control': 'no-store' })
  if (token !== existing)
    headers.append(
      'Set-Cookie',
      `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${publicOrigin.startsWith('https://') ? '; Secure' : ''}`,
    )
  const client = await req.payload.db.pool.connect()
  try {
    if (req.method === 'GET') {
      const result = await client.query(
        `SELECT count(l.id)::int AS count, coalesce(bool_or(l.browser = $2), false) AS liked FROM ${collection} item LEFT JOIN likes l ON l.${column} = item.id WHERE item.id = $1 AND item._status = 'published' GROUP BY item.id`,
        [rawID, browser],
      )
      if (!result.rowCount) return Response.json({ error: 'Not found' }, { status: 404 })
      return Response.json(result.rows[0], { headers })
    }
    await client.query('BEGIN')
    await client.query("SET LOCAL lock_timeout = '3s'")
    // The row lock serializes toggles and publication changes for this item.
    const item = await client.query(
      `SELECT id FROM ${collection} WHERE id = $1 AND _status = 'published' FOR UPDATE`,
      [rawID],
    )
    if (!item.rowCount) {
      await client.query('ROLLBACK')
      return Response.json({ error: 'Not found' }, { status: 404 })
    }
    if (req.method === 'POST') {
      const deleted = await client.query(
        `DELETE FROM likes WHERE ${column} = $1 AND browser = $2 RETURNING id`,
        [rawID, browser],
      )
      if (!deleted.rowCount) {
        await client.query(
          `INSERT INTO likes (${column}, browser, created_at, updated_at) VALUES ($1, $2, now(), now())`,
          [rawID, browser],
        )
      }
    }
    const result = await client.query(
      `SELECT count(*)::int AS count, coalesce(bool_or(browser = $2), false) AS liked FROM likes WHERE ${column} = $1`,
      [rawID, browser],
    )
    await client.query('COMMIT')
    return Response.json(result.rows[0], { headers })
  } catch (error) {
    if (req.method === 'POST') await client.query('ROLLBACK')
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === '55P03') {
      return Response.json({ error: 'Please retry' }, { status: 503 })
    }
    throw error
  } finally {
    client.release()
  }
}

export const likesEndpoint: Endpoint[] = [
  { path: '/likes', method: 'get', handler: handleLikes },
  { path: '/likes', method: 'post', handler: handleLikes },
]
