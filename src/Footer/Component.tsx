import Link from 'next/link'
import React from 'react'
import { SocialLinks } from '@/components/SocialLinks'

export async function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-shell site-footer__inner" data-nosnippet="">
        <p>Amigurumis, crochet, manualidades y más.</p>
        <nav className="site-footer__links" aria-label="Explorar el sitio">
          <Link href="/portfolio">Portfolio</Link>
          <Link href="/patrones-gratis">Patrones gratis</Link>
          <Link href="/recomendaciones">Recomendaciones</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/sobre-mi">Sobre mí</Link>
          <Link href="/contacto">Contacto</Link>
        </nav>
        <SocialLinks />
      </div>
    </footer>
  )
}
