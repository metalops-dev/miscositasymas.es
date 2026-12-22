import type { CollectionConfig, PayloadRequest } from 'payload'
import { APIError } from 'payload'
import { sql } from '@payloadcms/db-postgres'

import { authenticated } from '../access/authenticated'

async function requireUnchangedNote(req: PayloadRequest, id: number | string) {
  const expected = req.headers.get('x-editorial-note-revision')
  const transactionID = await req.transactionID
  const db = req.payload.db as typeof req.payload.db & {
    sessions: Record<
      string,
      {
        db: {
          execute: (
            query: ReturnType<typeof sql>,
          ) => Promise<{ rows: { revision: number | string }[] }>
        }
      }
    >
  }
  const transaction = transactionID && db.sessions[transactionID]?.db
  if (!expected || !transaction)
    throw new APIError('La nota debe recargarse antes de modificarla.', 409)
  const result = await transaction.execute(
    sql`SELECT revision FROM editorial_notes WHERE id = ${id} FOR UPDATE`,
  )
  const revision = result.rows[0]?.revision
  if (!revision || String(revision) !== expected)
    throw new APIError('La nota ha cambiado. Recárgala antes de modificarla.', 409)
  return Number(revision)
}

export const EditorialNotes: CollectionConfig = {
  slug: 'editorial-notes',
  disableBulkEdit: true,
  disableBulkDelete: true,
  admin: { hidden: true },
  access: {
    create: authenticated,
    read: authenticated,
    update: ({ req }) => (req.user ? { author: { equals: req.user.id } } : false),
    delete: ({ req }) => (req.user ? { author: { equals: req.user.id } } : false),
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (operation === 'update')
          return {
            ...data,
            revision: (await requireUnchangedNote(req, originalDoc.id)) + 1,
          }
        return { ...data, revision: 1 }
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        await requireUnchangedNote(req, id)
      },
    ],
    beforeValidate: [
      ({ data, operation, req }) => {
        if (operation === 'create') {
          if (!req.user) throw new APIError('Authentication required', 403)
          if (Boolean(data?.post) === Boolean(data?.work))
            throw new APIError('Exactly one publication is required', 400)
          return { ...data, author: req.user.id }
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'post',
      type: 'relationship',
      relationTo: 'posts',
      access: { update: () => false },
    },
    {
      name: 'work',
      type: 'relationship',
      relationTo: 'works',
      access: { update: () => false },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      access: { create: () => false, update: () => false },
    },
    { name: 'body', type: 'textarea', required: true, maxLength: 10000 },
    {
      name: 'revision',
      type: 'number',
      required: true,
      defaultValue: 1,
      access: { create: () => false, update: () => false },
    },
  ],
}
