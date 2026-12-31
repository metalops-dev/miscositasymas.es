import Link from 'next/link'
import React from 'react'
import { SocialLinks } from '@/components/SocialLinks'

export async function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-shell site-footer__inner" data-nosnippet="">
        <div className="site-footer__brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="site-footer__yarn"
            src="/images/yarn-ball.svg"
            alt=""
            aria-hidden="true"
            width={180}
            height={100}
            loading="lazy"
            decoding="async"
          />
          <p>Amigurumis, crochet, manualidades y más.</p>
        </div>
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
