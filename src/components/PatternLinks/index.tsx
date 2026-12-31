import type { Work } from '@/payload-types'
import { ArrowUpRight, User } from 'lucide-react'

type Links = NonNullable<Work['patternLinks']>

export function safePatternLinks(links: Work['patternLinks']): Links {
  return (
    links?.filter((link) => {
      try {
        return ['http:', 'https:'].includes(new URL(link.url).protocol)
      } catch {
        return false
      }
    }) ?? []
  )
}

export function PatternLinks({ links, compact = false }: { links: Links; compact?: boolean }) {
  return (
    <ul className="pattern-links">
      {links.map((link, index) => (
        <li key={link.id ?? index}>
          {compact && link.description && (
            <p className="pattern-links__title">{link.description}</p>
          )}
          <a
            className="text-link"
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              compact && (link.description || link.source)
                ? `Ver patrón gratis: ${[link.description, link.source].filter(Boolean).join(' — ')}`
                : undefined
            }
          >
            {compact ? (
              <>
                Ver patrón gratis <ArrowUpRight aria-hidden="true" size={16} />
              </>
            ) : link.source ? (
              `Ver patrón en ${link.source}`
            ) : (
              'Ver patrón'
            )}
          </a>
          {compact && link.source && (
            <span className="pattern-links__source">
              <User aria-hidden="true" size={15} />
              Patrón de {link.source}
            </span>
          )}
          {!compact && link.description && <p>{link.description}</p>}
        </li>
      ))}
    </ul>
  )
}
