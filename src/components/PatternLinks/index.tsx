import type { Work } from '@/payload-types'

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
            {compact
              ? 'Ver patrón gratis'
              : link.source
                ? `Ver patrón en ${link.source}`
                : 'Ver patrón'}
          </a>
          {compact && link.source && <span>Patrón de {link.source}</span>}
          {link.description && <p>{link.description}</p>}
        </li>
      ))}
    </ul>
  )
}
