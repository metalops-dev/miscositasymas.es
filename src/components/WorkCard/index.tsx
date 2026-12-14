import Link from 'next/link'
import React from 'react'

import { Media } from '@/components/Media'
import type { Work } from '@/payload-types'

export type WorkCardData = Pick<
  Work,
  'id' | 'title' | 'slug' | 'heroImage' | 'publishedAt' | 'categories'
>

export function WorkCard({
  work,
  size = '(min-width: 960px) 25vw, 50vw',
  headingLevel = 'h2',
}: {
  work: WorkCardData
  size?: string
  headingLevel?: 'h2' | 'h3'
}) {
  const Heading = headingLevel
  const hero = typeof work.heroImage === 'object' ? work.heroImage : null
  const category =
    Array.isArray(work.categories) && typeof work.categories[0] === 'object'
      ? work.categories[0]
      : null

  return (
    <article className="work-card">
      <Link href={`/${work.slug}`}>
        <div className="work-card__image">
          <span className="work-card__stitch" aria-hidden="true">
            ✦
          </span>
          {hero ? (
            <Media resource={hero} imgClassName="work-card__photo" size={size} />
          ) : (
            <span aria-hidden="true" className="work-card__empty">
              {work.title.slice(0, 1)}
            </span>
          )}
        </div>
        <div className="work-card__body">
          <p>
            <span className="work-card__dot" aria-hidden="true" />
            {category?.title ?? 'Manualidades'}
          </p>
          <Heading>{work.title}</Heading>
          {work.publishedAt && (
            <time dateTime={work.publishedAt}>
              {new Intl.DateTimeFormat('es-ES', { year: 'numeric' }).format(
                new Date(work.publishedAt),
              )}
            </time>
          )}
        </div>
      </Link>
    </article>
  )
}
