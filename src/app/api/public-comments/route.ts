import config from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

type Collection = 'posts' | 'works'

async function target(collection: string | null, slug: string | null) {
  if ((collection !== 'posts' && collection !== 'works') || !slug || slug.length > 200) return null
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection,
    overrideAccess: false,
    depth: 0,
    limit: 1,
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
  })
  return result.docs[0]
    ? { payload, collection: collection as Collection, id: result.docs[0].id }
    : null
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const page = Number(params.get('page') ?? '1')
  if (!Number.isSafeInteger(page) || page < 1)
    return Response.json({ error: 'Solicitud inválida' }, { status: 400 })
  const found = await target(params.get('collection'), params.get('slug'))
  if (!found) return Response.json({ error: 'No encontrado' }, { status: 404 })
  const field = found.collection === 'posts' ? 'post' : 'work'
  const comments = await found.payload.find({
    collection: 'comments',
    depth: 0,
    limit: 100,
    page,
    sort: 'createdAt',
    where: { and: [{ [field]: { equals: found.id } }, { status: { equals: 'approved' } }] },
  })
  return Response.json(
    {
      docs: comments.docs.map(({ id, name, message, createdAt }) => ({
        id,
        name,
        message,
        createdAt,
      })),
      hasNextPage: comments.hasNextPage,
    },
    {
      headers: { 'Cache-Control': 'no-store' },
    },
  )
}

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return Response.json({ error: 'Solicitud inválida' }, { status: 415 })
  }
  // Bound the streamed body even when Content-Length is absent or false.
  const reader = request.body?.getReader()
  if (!reader) return Response.json({ error: 'Solicitud inválida' }, { status: 400 })
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > 8192) {
      await reader.cancel()
      return Response.json({ error: 'Solicitud demasiado grande' }, { status: 413 })
    }
    chunks.push(value)
  }
  let data: unknown
  try {
    const bytes = new Uint8Array(size)
    let offset = 0
    for (const chunk of chunks) {
      bytes.set(chunk, offset)
      offset += chunk.length
    }
    data = JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return Response.json({ error: 'Solicitud inválida' }, { status: 400 })
  }
  if (!data || typeof data !== 'object' || Array.isArray(data))
    return Response.json({ error: 'Solicitud inválida' }, { status: 400 })
  const { collection, slug, name, message } = data as Record<string, unknown>
  if (
    typeof collection !== 'string' ||
    typeof slug !== 'string' ||
    typeof name !== 'string' ||
    typeof message !== 'string' ||
    !name.trim() ||
    name.trim().length > 80 ||
    !message.trim() ||
    message.trim().length > 2000
  ) {
    return Response.json({ error: 'Comprueba el nombre y el comentario' }, { status: 400 })
  }
  const found = await target(collection, slug)
  if (!found) return Response.json({ error: 'No encontrado' }, { status: 404 })
  await found.payload.create({
    collection: 'comments',
    data: {
      name: name.trim(),
      message: message.trim(),
      status: 'pending',
      ...(found.collection === 'posts' ? { post: found.id } : { work: found.id }),
    },
  })
  return Response.json({ ok: true }, { status: 201 })
}
