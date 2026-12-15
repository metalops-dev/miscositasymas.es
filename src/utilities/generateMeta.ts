import type { Metadata } from 'next'

import type { Media, Page, Post, Work, Config } from '../payload-types'

import { canonicalURL, normalizeSeoTitle, siteConfig } from './siteConfig'
import { seoExcerpt } from './seoExcerpt'
import { mergeOpenGraph } from './mergeOpenGraph'

type ImageReference = Media | Config['db']['defaultIDType'] | null | undefined

const getImageURL = (image: ImageReference) => {
  if (
    image &&
    typeof image === 'object' &&
    (!image.mimeType || image.mimeType.startsWith('image/'))
  ) {
    const url = image.sizes?.og?.url || image.url
    if (url) {
      try {
        const absolute = new URL(url, siteConfig.url)
        if (absolute.protocol === 'https:' || absolute.protocol === 'http:')
          return absolute.toString()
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
  const title = normalizeSeoTitle(meta?.title || doc?.title || siteConfig.name)
  const excerpt = doc && 'content' in doc ? seoExcerpt(doc.content) : undefined
  const description =
    meta?.description?.trim() || excerpt || args.description || siteConfig.description
  const candidates: ImageReference[] = [meta?.image]
  if (useContentImages && doc) {
    if ('heroImage' in doc) candidates.push(doc.heroImage)
    if ('gallery' in doc) candidates.push(...(doc.gallery ?? []).map((entry) => entry.image))
  }
  const image = candidates.map(getImageURL).find(Boolean)
  const openGraph = mergeOpenGraph({
    type: useContentImages && path.startsWith('/posts/') ? 'article' : 'website',
    title,
    description,
    url: `${path.replace(/\/$/, '')}/`,
    ...(image ? { images: [{ url: image }] } : {}),
  })

  return {
    description,
    alternates: { canonical: `${path.replace(/\/$/, '')}/` },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image || canonicalURL(siteConfig.defaultOgImage)],
    },
    title,
  }
}
