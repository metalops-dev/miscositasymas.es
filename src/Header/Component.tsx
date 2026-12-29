import Link from 'next/link'
import React from 'react'

export async function Header() {
  return (
    <header className="site-header">
      <div className="site-shell site-header__inner">
        <Link className="site-wordmark" href="/">
          <span className="site-wordmark__mark" aria-hidden="true">
            ✿
          </span>
          <span>
            Mis Cositas <em>y Más</em>
          </span>
        </Link>
        <nav aria-label="Principal" className="site-nav">
          <Link href="/portfolio">Portfolio</Link>
          <Link href="/patrones-gratis">Patrones gratis</Link>
          <Link href="/recomendaciones">Recomendaciones</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/sobre-mi">Sobre mí</Link>
          <Link href="/contacto">Contacto</Link>
        </nav>
      </div>
    </header>
  )
}
