import { PolaroidCard } from '@/components/scrapbook'
import type { WorkCardData } from '@/components/WorkCard'
import { safePatternLinks } from '@/components/PatternLinks'
import type { Work } from '@/payload-types'

export type PatternWork = WorkCardData & Pick<Work, 'patternLinks'>

export function PatternEntry({ work }: { work: PatternWork }) {
  const links = safePatternLinks(work.patternLinks)
  const sources = [
    ...new Set(
      links
        .map((link) => link.source?.trim())
        .filter((source): source is string => Boolean(source)),
    ),
  ]
  return (
    <PolaroidCard
      work={work}
      variant="pattern"
      className="patterns-card"
      pattern={{ available: links.length > 0, sources }}
    />
  )
}
