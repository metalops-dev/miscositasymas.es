import type { Metadata } from 'next'

import type { Media, Page, Post, Work, Config } from '../payload-types'

import { getServerSideURL } from './getURL'
import { mergeOpenGraph } from './mergeOpenGraph'

type ImageReference = Media | Config['db']['defaultIDType'] | null | undefined

const getImageURL = (image: ImageReference) => {
  if (image && typeof image === 'object' && (!image.mimeType || image.mimeType.startsWith('image/'))) {
    const url = image.sizes?.og?.url || image.url
    if (url) {
      try {
        const absolute = new URL(url, getServerSideURL())
        if (absolute.protocol === 'https:' || absolute.protocol === 'http:') return absolute.toString()
      } catch {
        return undefined
      }
    }
  }
}

type SocialDocument = Partial<Page> | Partial<Post> | Partial<Work>

export const generateMeta = async (args: {
  doc: SocialDocument | null
  path: string
  useContentImages?: boolean
  description?: string
}): Promise<Metadata> => {
  const { doc, path, useContentImages = false } = args
  const meta = doc && 'meta' in doc ? doc.meta : undefined
  const title = meta?.title || doc?.title || 'Mis Cositas y Más'
  const description = meta?.description || args.description || 'Amigurumis, crochet, manualidades y más.'
  const candidates: ImageReference[] = [meta?.image]
  if (useContentImages && doc) {
    if ('heroImage' in doc) candidates.push(doc.heroImage)
    if ('gallery' in doc) candidates.push(...(doc.gallery ?? []).map((entry) => entry.image))
  }
  const image = candidates.map(getImageURL).find(Boolean)
  const openGraph = mergeOpenGraph({
    type: 'website',
    title,
    description,
    url: path,
    ...(image ? { images: [{ url: image }] } : {}),
  })

  return {
    description,
    alternates: { canonical: `${path.replace(/\/$/, '')}/` },
    openGraph,
    title,
  }
}
