import Link from 'next/link'
import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from 'react'
import { WorkCard, type WorkCardData } from '@/components/WorkCard'

export type TapeVariant = 'gingham' | 'polka' | 'grid'

export function WashiTape({
  variant = 'gingham',
  className,
  style,
}: {
  variant?: TapeVariant
  className?: string
  style?: CSSProperties
}) {
  return (
    <span
      aria-hidden="true"
      className={`washi-tape washi-tape--${variant}${className ? ` ${className}` : ''}`}
      style={style}
    />
  )
}

export function DecorativeSticker({
  src,
  className,
  width,
  height,
  priority = false,
}: {
  src: string
  className?: string
  width: number
  height: number
  priority?: boolean
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`decorative-sticker${className ? ` ${className}` : ''}`}
      src={src}
      alt=""
      aria-hidden="true"
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  )
}

export function LaceDivider({ className }: { className?: string }) {
  return <div aria-hidden="true" className={`lace-divider${className ? ` ${className}` : ''}`} />
}

type StitchedBoardProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType
  tone?: 'cream' | 'linen' | 'pink'
  children: ReactNode
}

export function StitchedBoard({
  as: Tag = 'div',
  tone = 'cream',
  className,
  children,
  ...rest
}: StitchedBoardProps) {
  return (
    <Tag
      className={`stitched-board stitched-board--${tone}${className ? ` ${className}` : ''}`}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export function ScrapbookNote({
  children,
  className,
  tape = 'gingham',
}: {
  children: ReactNode
  className?: string
  tape?: TapeVariant
}) {
  return (
    <aside className={`post-it-note scrapbook-note${className ? ` ${className}` : ''}`}>
      <span className="post-it-note__paper" aria-hidden="true" />
      {children}
      <WashiTape className="scrapbook-note__tape" variant={tape} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="post-it-note__doodle"
        src="/images/thread-heart.svg"
        alt=""
        aria-hidden="true"
        width={300}
        height={100}
        loading="lazy"
        decoding="async"
      />
    </aside>
  )
}

const TILTS = ['-0.9deg', '0.7deg', '-0.5deg', '0.8deg', '-0.3deg', '1deg']
const TAPES: TapeVariant[] = ['gingham', 'polka', 'grid']

export function polaroidVariant(work: { id?: number | string | null; slug?: string | null }) {
  const seed =
    typeof work.id === 'number'
      ? work.id
      : [...(work.slug ?? String(work.id ?? ''))].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return {
    tilt: TILTS[Math.abs(seed) % TILTS.length],
    tape: TAPES[Math.abs(seed * 5 + 1) % TAPES.length],
    tapeOffset: `${(Math.abs(seed) % 7) - 3}px`,
  }
}

export type PolaroidVariant = 'standard' | 'featured' | 'compact' | 'pattern'

export function PolaroidFrame({
  variant = 'standard',
  tape = 'gingham',
  tilt = '-0.9deg',
  tapeOffset = '0px',
  className,
  style,
  children,
}: {
  variant?: PolaroidVariant
  tape?: TapeVariant
  tilt?: string
  tapeOffset?: string
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    <div
      className={`polaroid-card polaroid-card--${variant}${className ? ` ${className}` : ''}`}
      data-tape={tape}
      data-variant={variant}
      style={{ ...style, '--tilt': tilt, '--tape-offset': tapeOffset } as CSSProperties}
    >
      <WashiTape variant={tape} className="polaroid-card__tape" />
      {children}
    </div>
  )
}

export type PolaroidPattern = {
  available: boolean
  sources: string[]
}

export function PolaroidCard({
  work,
  variant = 'standard',
  actionLabel,
  headingLevel,
  pattern,
  className,
  style,
  children,
}: {
  work: WorkCardData
  variant?: PolaroidVariant
  actionLabel?: string
  headingLevel?: 'h2' | 'h3'
  pattern?: PolaroidPattern
  className?: string
  style?: CSSProperties
  children?: ReactNode
}) {
  const { tilt, tape, tapeOffset } = polaroidVariant(work)
  const workVariant = variant === 'featured' || variant === 'compact' ? 'default' : 'creation'
  const label = actionLabel ?? (variant === 'standard' ? 'Ver creación →' : undefined)
  return (
    <PolaroidFrame
      variant={variant}
      tape={tape}
      tilt={tilt}
      tapeOffset={tapeOffset}
      className={className}
      style={style}
    >
      <WorkCard work={work} variant={workVariant} actionLabel={label} headingLevel={headingLevel} />
      {variant === 'pattern' && pattern && (
        <div className="patterns-card__footer">
          {pattern.available && (
            <span className="patterns-card__availability">Patrón gratuito</span>
          )}
          <span className="patterns-card__action-row">
            <Link className="patterns-card__action" href={`/${work.slug}`}>
              Ver patrón <span aria-hidden="true">→</span>
            </Link>
            {pattern.sources.map((source) => (
              <span key={source} className="patterns-card__source">
                Por {source}
              </span>
            ))}
          </span>
        </div>
      )}
      {children}
    </PolaroidFrame>
  )
}
