import type { ReactNode } from 'react'
import { WorkCard, type WorkCardData } from '@/components/WorkCard'

export function CreationCard({
  work,
  variant = 'creation',
  actionLabel,
  className,
  children,
}: {
  work: WorkCardData
  variant?: 'default' | 'creation'
  actionLabel?: string
  className?: string
  children?: ReactNode
}) {
  return (
    <div className={className ? `polaroid-card ${className}` : 'polaroid-card'}>
      <WorkCard work={work} variant={variant} actionLabel={actionLabel} />
      {children}
    </div>
  )
}
