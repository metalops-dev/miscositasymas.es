import Link from 'next/link'

export function RSSBanner() {
  return (
    <aside className="rss-banner">
      <span className="rss-banner__icon" aria-hidden="true">
        ◔
      </span>
      <div>
        <strong>¿Quieres seguir el ovillo?</strong>
        <p>Suscríbete al RSS y recibe las nuevas historias y obras.</p>
      </div>
      <Link href="/blog/rss.xml">Suscribirme al RSS</Link>
    </aside>
  )
}
