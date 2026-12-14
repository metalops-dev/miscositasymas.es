import type { Metadata } from 'next'

import type { Media, Page, Post, Config } from '../payload-types'

import { getServerSideURL } from './getURL'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  if (image && typeof image === 'object') {
    const url = image.sizes?.og?.url || image.url
    if (url) return new URL(url, getServerSideURL()).toString()
  }
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
  path: string
}): Promise<Metadata> => {
  const { doc, path } = args
  const title = doc?.meta?.title || doc?.title || 'Mis Cositas y Más'
  const description = doc?.meta?.description || undefined
  const image = getImageURL(doc?.meta?.image)

  return {
    description,
    alternates: { canonical: `${path.replace(/\/$/, '')}/` },
    openGraph: {
      type: 'website',
      siteName: 'Mis Cositas y Más',
      title,
      description,
      url: path,
      ...(image ? { images: [{ url: image }] } : {}),
    },
    title,
  }
}
