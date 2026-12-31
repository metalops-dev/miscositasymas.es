'use client'

import { useState } from 'react'
import { ExternalLink } from 'lucide-react'

import { Media } from '@/components/Media'
import { PolaroidFrame, polaroidVariant } from '@/components/scrapbook'
import type { Product } from '@/payload-types'
import {
  isAmazonSearchUrl,
  recommendationCta,
  type Recommendation,
} from '@/utilities/recommendations'

export type RecommendationCardItem = Recommendation & {
  image?: Product['image']
  categorySlug?: string
  icon?: string | null
}

const categoryArtwork: Record<string, string> = {
  herramientas: '/images/category-tools.webp',
  materiales: '/images/category-materials.webp',
  accesorios: '/images/category-accessories.webp',
  libros: '/images/category-books.webp',
}

function RecommendationArt({ item }: { item: RecommendationCardItem }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const image = typeof item.image === 'object' ? item.image : null
  const showPhoto = image?.url && image.url !== failedUrl && !isAmazonSearchUrl(item.url)
  const artwork = categoryArtwork[item.categorySlug ?? '']

  return (
    <div className="recommendations-card__art">
      {showPhoto ? (
        <div onErrorCapture={() => setFailedUrl(image.url ?? null)}>
          <Media
            alt={image.alt || item.title}
            resource={image}
            imgClassName="recommendations-card__photo"
            size="(min-width: 64rem) 30vw, (min-width: 40rem) 45vw, 90vw"
          />
        </div>
      ) : artwork ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={artwork} alt="" width={512} height={512} loading="lazy" decoding="async" />
      ) : (
        <span className="recommendations-card__fallback">{item.category || 'Recomendación'}</span>
      )}
    </div>
  )
}

export function RecommendationCard({
  item,
  affiliate,
}: {
  item: RecommendationCardItem
  affiliate: boolean
}) {
  const { tilt, tape, tapeOffset } = polaroidVariant({ id: item.id })
  const cta = recommendationCta(item.url)

  return (
    <PolaroidFrame
      variant="standard"
      tape={tape}
      tilt={tilt}
      tapeOffset={tapeOffset}
      className="recommendations-card"
    >
      <RecommendationArt item={item} />
      <div className="recommendations-card__body">
        <p className="recommendations-card__category">
          <span className="recommendations-card__dot" aria-hidden="true" />
          {item.category}
        </p>
        <h3>{item.title}</h3>
        <p className="recommendations-card__description">{item.description}</p>
        <a
          className="recommendations-card__link"
          href={item.url}
          target="_blank"
          rel={affiliate ? 'sponsored noopener noreferrer' : 'noopener noreferrer'}
        >
          {cta}
          <ExternalLink size={16} aria-hidden="true" />
          <span className="sr-only"> (se abre en una pestaña nueva)</span>
        </a>
      </div>
    </PolaroidFrame>
  )
}
