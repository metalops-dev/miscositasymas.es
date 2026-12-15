import type { Metadata } from 'next'
import { canonicalURL, siteConfig } from './siteConfig'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description: siteConfig.description,
  images: [{ url: canonicalURL(siteConfig.defaultOgImage) }],
  siteName: siteConfig.name,
  title: siteConfig.homeTitle,
  locale: siteConfig.locale,
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => ({
  ...defaultOpenGraph,
  ...og,
  siteName: siteConfig.name,
  locale: siteConfig.locale,
  images: og?.images ?? defaultOpenGraph.images,
})
