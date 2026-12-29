import Link from 'next/link'
import { WorkCard, type WorkCardData } from '@/components/WorkCard'
import { PatternLinks, safePatternLinks } from '@/components/PatternLinks'
import type { Work } from '@/payload-types'

export type PatternWork = WorkCardData & Pick<Work, 'patternLinks'>

export function PatternEntry({ work }: { work: PatternWork }) {
  const links = safePatternLinks(work.patternLinks)
  return (
    <article className="patterns-card">
      <WorkCard work={work} />
      {links.length > 0 ? (
        <div className="patterns-card__links">
          <span className="patterns-entry__badge">Patrón disponible</span>
          <PatternLinks links={links} />
        </div>
      ) : (
        <Link className="text-link" href={`/${work.slug}`}>
          Ver creación →
        </Link>
      )}
    </article>
  )
}
