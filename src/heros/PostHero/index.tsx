import Link from 'next/link'
import React from 'react'

import type { Post } from '@/payload-types'
import { Media } from '@/components/Media'
import { formatAuthors } from '@/utilities/formatAuthors'
import { formatDateTime } from '@/utilities/formatDateTime'

export const PostHero: React.FC<{ post: Post }> = ({ post }) => {
  const { categories, heroImage, populatedAuthors, publishedAt, title } = post
  const authors = populatedAuthors ? formatAuthors(populatedAuthors) : ''
  const categoryNames = categories
    ?.filter((category) => typeof category === 'object' && category !== null)
    .map((category) => category.title)
    .filter(Boolean)
    .join(', ')

  return (
    <header className="post-hero-notebook">
      <Link className="post-hero-notebook__back" href="/blog">
        ← Volver al blog
      </Link>
      <h1>{title}</h1>
      {(publishedAt || authors || categoryNames) && (
        <div className="post-hero-notebook__meta">
          {publishedAt && <time dateTime={publishedAt}>{formatDateTime(publishedAt)}</time>}
          {authors && <span>Por {authors}</span>}
          {categoryNames && <span>{categoryNames}</span>}
        </div>
      )}
      {typeof heroImage === 'object' &&
        heroImage?.url &&
        heroImage.mimeType?.startsWith('image/') && (
          <div className="post-hero-notebook__image">
            <Media
              resource={heroImage}
              fill
              priority
              imgClassName="post-hero-notebook__photo"
              size="(max-width: 48rem) 100vw, 48rem"
            />
          </div>
        )}
    </header>
  )
}
