import Link from 'next/link'
import { Media } from '@/components/Media'
import { PatternLinks, safePatternLinks } from '@/components/PatternLinks'
import type { Work } from '@/payload-types'

export type PatternWork = Pick<Work, 'id' | 'title' | 'slug' | 'heroImage' | 'patternLinks'>

export function PatternEntry({ work }: { work: PatternWork }) {
  const image = typeof work.heroImage === 'object' ? work.heroImage : null
  const links = safePatternLinks(work.patternLinks)
  return (
    <article className="patterns-entry">
      <Link
        className="patterns-entry__image"
        href={`/${work.slug}`}
        tabIndex={-1}
        aria-hidden="true"
      >
        {image ? (
          <Media
            resource={image}
            imgClassName="patterns-entry__photo"
            size="(min-width: 48rem) 12rem, 7rem"
          />
        ) : (
          <span className="patterns-entry__placeholder" aria-hidden="true">
            {work.title.slice(0, 1)}
          </span>
        )}
      </Link>
      <div className="patterns-entry__content">
        <h2>
          <Link href={`/${work.slug}`}>{work.title}</Link>
        </h2>
        {links.length > 0 ? (
          <>
            <span className="patterns-entry__badge">Patrón disponible</span>
            <PatternLinks links={links} />
          </>
        ) : (
          <Link className="text-link" href={`/${work.slug}`}>
            Ver creación →
          </Link>
        )}
      </div>
    </article>
  )
}
