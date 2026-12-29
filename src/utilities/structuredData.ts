import { canonicalURL, siteConfig } from './siteConfig'
import { seoExcerpt } from './seoExcerpt'

export const creatorSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': canonicalURL('/sobre-mi/#person'),
  name: 'Emar',
  url: canonicalURL('/sobre-mi/'),
  image: canonicalURL('/images/emar-crochet.webp'),
  sameAs: [
    'https://www.instagram.com/miscositasymas/',
    'https://es.pinterest.com/MisCositasYmas/',
    'https://www.facebook.com/Miscositasymas',
    'https://x.com/Miscositasymas',
  ],
}

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': canonicalURL('/#website'),
  url: canonicalURL('/'),
  name: siteConfig.name,
  alternateName: siteConfig.displayName,
  description: siteConfig.description,
  inLanguage: siteConfig.language,
  publisher: { '@id': creatorSchema['@id'] },
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: canonicalURL(item.path),
    })),
  }
}

export function contentSchema(
  type: 'CreativeWork' | 'BlogPosting',
  doc: {
    title: string
    content?: unknown
    publishedAt?: string | null
    updatedAt?: string | null
    heroImage?: unknown
    gallery?: { image?: unknown }[] | null
    populatedAuthors?: { name?: string | null }[] | null
  },
  path: string,
) {
  const url = canonicalURL(path)
  const authors = doc.populatedAuthors?.flatMap((author) =>
    author.name ? [{ '@type': 'Person', name: author.name }] : [],
  )
  const images = [doc.heroImage, ...(doc.gallery ?? []).map((entry) => entry.image)].flatMap(
    (value) => {
      if (!value || typeof value !== 'object') return []
      const media = value as { url?: string | null; mimeType?: string | null }
      if (!media.url || (media.mimeType && !media.mimeType.startsWith('image/'))) return []
      try {
        const imageURL = canonicalURL(media.url)
        return /^https?:\/\//.test(imageURL) ? [imageURL] : []
      } catch {
        return []
      }
    },
  )
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': url + '#content',
    url,
    name: doc.title,
    ...(type === 'BlogPosting' ? { headline: doc.title } : {}),
    description: seoExcerpt(doc.content),
    inLanguage: siteConfig.language,
    datePublished: doc.publishedAt || undefined,
    dateModified: doc.updatedAt || undefined,
    ...(images.length ? { image: [...new Set(images)] } : {}),
    ...(type === 'CreativeWork'
      ? { creator: { '@type': 'Person', '@id': creatorSchema['@id'], name: creatorSchema.name } }
      : {}),
    ...(type === 'BlogPosting'
      ? {
          author: authors?.length
            ? authors
            : [{ '@type': 'Person', '@id': creatorSchema['@id'], name: creatorSchema.name }],
          publisher: { '@id': creatorSchema['@id'] },
        }
      : {}),
    isPartOf: { '@id': websiteSchema['@id'] },
    mainEntityOfPage: url,
  }
}
