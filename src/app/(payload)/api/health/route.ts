import config from '@payload-config'
import { getPayload } from 'payload'

export async function GET() {
  try {
    const payload = await getPayload({ config })
    await Promise.all([
      payload.find({ collection: 'media', depth: 0, limit: 1 }),
      payload.find({ collection: 'posts', depth: 0, limit: 1 }),
    ])
    return Response.json({ status: 'ok' })
  } catch {
    return Response.json({ status: 'unhealthy' }, { status: 503 })
  }
}
