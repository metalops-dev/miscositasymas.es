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

export function PatternLinks({ links }: { links: Links }) {
  return (
    <ul className="pattern-links">
      {links.map((link, index) => (
        <li key={link.id ?? index}>
          <a className="text-link" href={link.url} target="_blank" rel="noopener noreferrer">
            {link.source ? `Ver patrón en ${link.source}` : 'Ver patrón'}
          </a>
          {link.description && <p>{link.description}</p>}
        </li>
      ))}
    </ul>
  )
}
