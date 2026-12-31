import type { CSSProperties, ReactNode } from 'react'
import { WorkCard, type WorkCardData } from '@/components/WorkCard'

const TILTS = ['-1.8deg', '1.4deg', '-1.1deg', '1.7deg', '-0.6deg', '1.9deg']
const TAPES = ['gingham', 'polka', 'grid'] as const

export function polaroidVariant(work: Pick<WorkCardData, 'id' | 'slug'>) {
  const seed =
    typeof work.id === 'number'
      ? work.id
      : [...(work.slug ?? '')].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return {
    tilt: TILTS[Math.abs(seed) % TILTS.length],
    tape: TAPES[Math.abs(seed * 5 + 1) % TAPES.length],
  }
}

export function CreationCard({
  work,
  variant = 'creation',
  actionLabel,
  className,
  style,
  children,
}: {
  work: WorkCardData
  variant?: 'default' | 'creation'
  actionLabel?: string
  className?: string
  style?: CSSProperties
  children?: ReactNode
}) {
  const { tilt, tape } = polaroidVariant(work)
  return (
    <div
      className={className ? `polaroid-card ${className}` : 'polaroid-card'}
      data-tape={tape}
      style={{ ...style, '--tilt': tilt } as CSSProperties}
    >
      <WorkCard work={work} variant={variant} actionLabel={actionLabel} />
      {children}
    </div>
  )
}
