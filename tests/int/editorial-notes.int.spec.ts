// @vitest-environment node
import { beforeAll, afterAll, describe, expect, it, vi } from 'vitest'

vi.mock('next/cache', () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }))
import type { Payload } from 'payload'

const databaseURL = process.env.EDITORIAL_NOTES_TEST_DATABASE_URL

describe.skipIf(!databaseURL)('editorial notes API', () => {
  let payload: Payload
  let config: typeof import('@/payload.config').default
  let post: number
  let author: number
  let other: number
  let authorToken: string
  let otherToken: string
  let note: number
  let revision: string

  async function rest(
    path: string,
    method = 'GET',
    token?: string,
    body?: object,
    version?: string,
  ) {
    const { handleEndpoints } = await import('payload')
    const request = new Request(`http://localhost/api${path}`, {
      method,
      headers: {
        ...(token ? { Authorization: `JWT ${token}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(version ? { 'X-Editorial-Note-Revision': version } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    })
    return handleEndpoints({ config, path: new URL(request.url).pathname, request })
  }

  beforeAll(async () => {
    process.env.DATABASE_URL = databaseURL!
    process.env.PAYLOAD_SECRET = 'editorial-notes-test-secret-at-least-32-characters'
    const { default: payloadConfig } = await import('@/payload.config')
    config = payloadConfig
    const { getPayload } = await import('payload')
    payload = await getPayload({ config })
    const first = await payload.create({
      collection: 'users',
      data: { email: 'notes-author@example.test', password: 'password123', name: 'Author' },
    })
    const second = await payload.create({
      collection: 'users',
      data: { email: 'notes-other@example.test', password: 'password123', name: 'Other' },
    })
    author = first.id
    other = second.id
    authorToken = (
      await payload.login({
        collection: 'users',
        data: { email: first.email, password: 'password123' },
      })
    ).token!
    otherToken = (
      await payload.login({
        collection: 'users',
        data: { email: second.email, password: 'password123' },
      })
    ).token!
    post = (await payload.create({ collection: 'posts', draft: true, data: { title: 'Test' } })).id
  }, 120000)

  afterAll(async () => {
    await payload?.destroy()
  })

  it.each(['posts', 'works'] as const)(
    'creates and recovers an atomic draft and first note for %s',
    async (collection) => {
      const key = crypto.randomUUID()
      const request = {
        key,
        collection,
        body: `first ${collection} note`,
        data: { title: `Draft ${key}`, _status: 'published' },
      }
      expect((await rest('/editorial-note-draft', 'POST', undefined, request)).status).toBe(401)
      const [first, retry] = await Promise.all([
        rest('/editorial-note-draft', 'POST', authorToken, request),
        rest('/editorial-note-draft', 'POST', authorToken, request),
      ])
      expect(first.status).toBe(200)
      expect(retry.status).toBe(200)
      const result = await first.json()
      expect((await retry.json()).id).toBe(result.id)
      const doc = await payload.findByID({
        collection,
        id: result.id,
        draft: true,
        overrideAccess: true,
      })
      expect(doc._status).toBe('draft')
      expect(JSON.stringify(doc)).not.toContain(request.body)
      const notes = await payload.find({
        collection: 'editorial-notes',
        where: { [collection === 'posts' ? 'post' : 'work']: { equals: result.id } },
        overrideAccess: true,
      })
      expect(notes.totalDocs).toBe(1)
      expect(notes.docs[0].body).toBe(request.body)
      expect(
        (
          await rest(
            `/editorial-notes/${notes.docs[0].id}`,
            'DELETE',
            authorToken,
            undefined,
            String(notes.docs[0].revision),
          )
        ).status,
      ).toBe(200)
      expect(
        (await (await rest('/editorial-note-draft', 'POST', authorToken, request)).json()).id,
      ).toBe(result.id)
      expect((await rest('/editorial-note-draft', 'POST', otherToken, request)).status).toBe(409)
      expect(
        (await rest('/editorial-note-draft', 'POST', authorToken, { ...request, body: 'changed' }))
          .status,
      ).toBe(409)
    },
  )

  it('rolls back both draft and note when recording recovery fails', async () => {
    const key = crypto.randomUUID()
    const title = `rollback ${key}`
    const original = payload.create.bind(payload)
    const spy = vi.spyOn(payload, 'create').mockImplementation(((
      options: Parameters<typeof original>[0],
    ) => {
      if (options.collection === 'editorial-draft-operations') throw new Error('injected failure')
      return original(options)
    }) as typeof payload.create)
    try {
      expect(
        (
          await rest('/editorial-note-draft', 'POST', authorToken, {
            key,
            collection: 'posts',
            body: 'rollback note',
            data: { title },
          })
        ).status,
      ).toBe(500)
    } finally {
      spy.mockRestore()
    }
    const docs = await payload.find({
      collection: 'posts',
      draft: true,
      where: { title: { equals: title } },
      overrideAccess: true,
    })
    expect(docs.totalDocs).toBe(0)
    const notes = await payload.find({
      collection: 'editorial-notes',
      where: { body: { equals: 'rollback note' } },
      overrideAccess: true,
    })
    expect(notes.totalDocs).toBe(0)
  })

  it('rejects anonymous REST and GraphQL reads and writes', async () => {
    expect((await rest('/editorial-notes')).status).toBe(403)
    expect(
      (await rest('/editorial-notes', 'POST', undefined, { post, body: 'secret' })).status,
    ).toBe(403)
    const { GRAPHQL_POST } = await import('@payloadcms/next/routes')
    const response = await GRAPHQL_POST(config)(
      new Request('http://localhost/api/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: '{ EditorialNotes { docs { body } } }' }),
      }),
    )
    const result = await response.json()
    expect(result.data?.EditorialNotes?.docs ?? []).toEqual([])
    expect(JSON.stringify(result)).not.toContain('secret')
  })

  it('assigns author server-side and lets all editors read', async () => {
    const response = await rest('/editorial-notes', 'POST', authorToken, {
      post,
      author: other,
      body: 'private note',
    })
    expect(response.status).toBe(201)
    const result = await response.json()
    note = result.doc.id
    revision = String(result.doc.revision)
    expect(result.doc.author.id ?? result.doc.author).toBe(author)
    const read = await rest('/editorial-notes', 'GET', otherToken)
    expect((await read.json()).docs.map((doc: { body: string }) => doc.body)).toContain(
      'private note',
    )
    const filtered = await rest(
      `/editorial-notes?where[post][equals]=${post}&sort=createdAt,id`,
      'GET',
      otherToken,
    )
    expect(filtered.status).toBe(200)
    expect((await filtered.json()).docs.map((doc: { id: number }) => doc.id)).toContain(note)
    const publicationRead = await rest('/posts/' + post + '?draft=true&depth=2', 'GET', authorToken)
    expect(JSON.stringify(await publicationRead.json())).not.toContain('private note')
    const { GRAPHQL_POST } = await import('@payloadcms/next/routes')
    const graph = await GRAPHQL_POST(config)(
      new Request('http://localhost/api/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: '{ EditorialNotes { docs { body } } }' }),
      }),
    )
    const graphResult = await graph.json()
    expect(graphResult.errors).toBeDefined()
    expect(JSON.stringify(graphResult)).not.toContain('private note')
  })

  it('keeps work notes separate from post notes', async () => {
    const work = await payload.create({
      collection: 'works',
      draft: true,
      context: { disableRevalidate: true },
      data: { title: 'Test work' },
    })
    const created = await rest('/editorial-notes', 'POST', otherToken, {
      work: work.id,
      body: 'work note',
    })
    expect(created.status).toBe(201)
    const postNotes = await rest(
      `/editorial-notes?where[post][equals]=${post}&sort=createdAt,id`,
      'GET',
      authorToken,
    )
    const workNotes = await rest(
      `/editorial-notes?where[work][equals]=${work.id}&sort=createdAt,id`,
      'GET',
      authorToken,
    )
    expect((await postNotes.json()).docs.map((doc: { body: string }) => doc.body)).toEqual([
      'private note',
    ])
    expect((await workNotes.json()).docs.map((doc: { body: string }) => doc.body)).toEqual([
      'work note',
    ])
  })

  it('only permits the author to update or delete, and prevents moving or reattributing a note', async () => {
    expect(
      (await rest(`/editorial-notes/${note}`, 'PATCH', otherToken, { body: 'stolen' })).status,
    ).toBe(403)
    expect((await rest(`/editorial-notes/${note}`, 'DELETE', otherToken)).status).toBe(403)
    expect(
      (await rest(`/editorial-notes/${note}`, 'PATCH', authorToken, { body: 'missing version' }))
        .status,
    ).toBe(409)
    const update = await rest(
      `/editorial-notes/${note}`,
      'PATCH',
      authorToken,
      { body: 'edited', author: other, post: null, revision: 999 },
      revision,
    )
    expect(update.status).toBe(200)
    const result = await update.json()
    expect(result.doc.author.id ?? result.doc.author).toBe(author)
    expect(result.doc.post.id ?? result.doc.post).toBe(post)
    expect(result.doc.revision).toBe(2)
    expect(
      (await rest(`/editorial-notes/${note}`, 'PATCH', authorToken, { body: 'stale' }, revision))
        .status,
    ).toBe(409)
    expect(
      (await rest(`/editorial-notes/${note}`, 'DELETE', authorToken, undefined, revision)).status,
    ).toBe(409)
    const concurrent = await Promise.all([
      rest(
        `/editorial-notes/${note}`,
        'PATCH',
        authorToken,
        { body: 'first' },
        String(result.doc.revision),
      ),
      rest(
        `/editorial-notes/${note}`,
        'PATCH',
        authorToken,
        { body: 'second' },
        String(result.doc.revision),
      ),
    ])
    expect(concurrent.map((res) => res.status).sort()).toEqual([200, 409])
    const winner = await concurrent.find((res) => res.status === 200)!.json()
    expect(winner.doc.revision).toBe(3)
    expect(
      (
        await rest(
          `/editorial-notes/${note}`,
          'DELETE',
          authorToken,
          undefined,
          String(winner.doc.revision),
        )
      ).status,
    ).toBe(200)
  })

  it('rolls back a note created with the same request transaction', async () => {
    const { createLocalReq } = await import('payload')
    const user = await payload.findByID({ collection: 'users', id: author })
    const req = await createLocalReq({ user }, payload)
    const transactionID = await payload.db.beginTransaction()
    expect(transactionID).toBeTruthy()
    req.transactionID = transactionID!
    await payload.create({
      collection: 'editorial-notes',
      data: { post, body: 'rolled back', author, revision: 1 },
      req,
    })
    await payload.db.rollbackTransaction(transactionID!)
    const notes = await payload.find({
      collection: 'editorial-notes',
      where: { body: { equals: 'rolled back' } },
    })
    expect(notes.totalDocs).toBe(0)
  })
})
