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
  variant = 'default',
  actionLabel,
}: {
  work: WorkCardData
  size?: string
  headingLevel?: 'h2' | 'h3'
  variant?: 'default' | 'creation'
  actionLabel?: string
}) {
  const Heading = headingLevel
  const hero = typeof work.heroImage === 'object' ? work.heroImage : null
  const category =
    Array.isArray(work.categories) && typeof work.categories[0] === 'object'
      ? work.categories[0]
      : null
  const year = work.publishedAt
    ? new Intl.DateTimeFormat('es-ES', { year: 'numeric' }).format(new Date(work.publishedAt))
    : null

  return (
    <article className="work-card">
      <Link className="work-card__link" href={`/${work.slug}`}>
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
          {variant === 'creation' ? (
            <p>
              <span className="work-card__dot" aria-hidden="true" />
              {category?.title ?? 'Manualidades'}
              {year && work.publishedAt && (
                <>
                  {' · '}
                  <time dateTime={work.publishedAt}>{year}</time>
                </>
              )}
            </p>
          ) : (
            <p>
              <span className="work-card__dot" aria-hidden="true" />
              {category?.title ?? 'Manualidades'}
            </p>
          )}
          <Heading>{work.title}</Heading>
          {variant === 'default' && work.publishedAt && (
            <time dateTime={work.publishedAt}>{year}</time>
          )}
        </div>
        {actionLabel && <span className="work-card__action">{actionLabel}</span>}
      </Link>
    </article>
  )
}
