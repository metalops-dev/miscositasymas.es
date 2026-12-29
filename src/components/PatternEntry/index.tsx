import Link from 'next/link'
import { CreationCard } from '@/components/CreationCard'
import type { WorkCardData } from '@/components/WorkCard'
import { safePatternLinks } from '@/components/PatternLinks'
import type { Work } from '@/payload-types'

export type PatternWork = WorkCardData & Pick<Work, 'patternLinks'>

export function PatternEntry({ work }: { work: PatternWork }) {
  const links = safePatternLinks(work.patternLinks)
  return (
    <CreationCard work={work} className="patterns-card">
      <div className="patterns-card__footer">
        {links.length > 0 ? (
          <>
            <span className="patterns-card__availability">Patrón gratuito</span>
            {links.map((link, index) => (
              <span key={link.id ?? index} className="patterns-card__action-row">
                <a
                  className="patterns-card__action"
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ver patrón ↗
                </a>
                {link.source && <span className="patterns-card__source">Por {link.source}</span>}
              </span>
            ))}
          </>
        ) : (
          <Link className="patterns-card__action" href={`/${work.slug}`}>
            Ver creación →
          </Link>
        )}
      </div>
    </CreationCard>
  )
}
