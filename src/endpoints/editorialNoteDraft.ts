import { createHash } from 'node:crypto'
import { sql } from '@payloadcms/db-postgres'
import {
  commitTransaction,
  initTransaction,
  killTransaction,
  type Endpoint,
  type PayloadRequest,
} from 'payload'

export const editorialNoteDraft: Endpoint = {
  path: '/editorial-note-draft',
  method: 'post',
  handler: async (req: PayloadRequest) => {
    if (!req.user) return Response.json({ error: 'Authentication required' }, { status: 401 })
    let input: {
      key?: unknown
      collection?: unknown
      body?: unknown
      data?: unknown
    }
    try {
      input = await req.json!()
    } catch {
      return Response.json({ error: 'Invalid request' }, { status: 400 })
    }
    const { key, collection, body, data } = input || {}
    if (
      typeof key !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key) ||
      (collection !== 'posts' && collection !== 'works') ||
      typeof body !== 'string' ||
      !body.trim() ||
      body.length > 10000 ||
      !data ||
      typeof data !== 'object' ||
      Array.isArray(data)
    )
      return Response.json({ error: 'Invalid request' }, { status: 400 })

    const operationKey = key.toLowerCase()
    const signature = createHash('sha256')
      .update(JSON.stringify({ collection, body, data }))
      .digest('hex')
    const started = await initTransaction(req)
    if (!started) return Response.json({ error: 'Transactions unavailable' }, { status: 503 })
    try {
      const transactionID = await req.transactionID
      const db = req.payload.db as typeof req.payload.db & {
        sessions: Record<
          string,
          {
            db: {
              execute: (query: ReturnType<typeof sql>) => Promise<unknown>
            }
          }
        >
      }
      const transaction = transactionID && db.sessions[transactionID]?.db
      if (!transaction) throw new Error('Transaction unavailable')
      await transaction.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${operationKey}))`)
      const existing = await req.payload.find({
        collection: 'editorial-draft-operations',
        where: { key: { equals: operationKey } },
        limit: 1,
        depth: 0,
        req,
        overrideAccess: true,
      })
      const operation = existing.docs[0]
      if (operation) {
        const author =
          typeof operation.author === 'object' ? operation.author?.id : operation.author
        if (author !== req.user.id || operation.signature !== signature) {
          await killTransaction(req)
          return Response.json({ error: 'Request key conflict' }, { status: 409 })
        }
        const target = collection === 'posts' ? operation.post : operation.work
        const id = typeof target === 'object' ? target?.id : target
        if (!id) throw new Error('Draft no longer exists')
        await commitTransaction(req)
        return Response.json({ id })
      }
      const doc = await req.payload.create({
        collection,
        data: { ...data, _status: 'draft' } as never,
        draft: true,
        req,
        overrideAccess: false,
      })
      await req.payload.create({
        collection: 'editorial-notes',
        data: {
          body,
          author: req.user.id,
          revision: 1,
          [collection === 'posts' ? 'post' : 'work']: doc.id,
        },
        req,
        overrideAccess: true,
      })
      await req.payload.create({
        collection: 'editorial-draft-operations',
        data: {
          key: operationKey,
          signature,
          author: req.user.id,
          [collection === 'posts' ? 'post' : 'work']: doc.id,
        },
        req,
        overrideAccess: true,
      })
      await commitTransaction(req)
      return Response.json({ id: doc.id })
    } catch (error) {
      await killTransaction(req)
      req.payload.logger.error({
        err: error,
        msg: 'Could not create editorial draft',
      })
      const status =
        typeof error === 'object' &&
        error !== null &&
        'status' in error &&
        typeof error.status === 'number' &&
        error.status >= 400 &&
        error.status < 500
          ? 422
          : 500
      return Response.json(
        { error: 'No se pudo guardar el borrador y la nota. Inténtalo de nuevo.' },
        { status },
      )
    }
  },
}
