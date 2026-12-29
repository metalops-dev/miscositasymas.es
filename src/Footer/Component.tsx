import Link from 'next/link'
import React from 'react'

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
        <nav className="site-footer__social" aria-label="Redes sociales">
          <span>Sígueme</span>
          <a href="https://www.instagram.com/miscositasymas/" rel="me" aria-label="Instagram">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <a href="https://es.pinterest.com/MisCositasYmas/" rel="me" aria-label="Pinterest">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M12 0a12 12 0 0 0-4.37 23.18c-.06-.95-.01-2.08.23-3.11l1.54-6.53s-.38-.76-.38-1.88c0-1.76 1.02-3.08 2.29-3.08 1.08 0 1.6.81 1.6 1.78 0 1.08-.69 2.69-1.04 4.18-.3 1.25.63 2.27 1.86 2.27 2.23 0 3.94-2.35 3.94-5.74 0-3-2.16-5.1-5.24-5.1-3.57 0-5.67 2.68-5.67 5.44 0 1.08.41 2.23.93 2.86a.37.37 0 0 1 .09.36l-.35 1.43c-.06.23-.18.28-.42.17-1.56-.73-2.53-3-2.53-4.83 0-3.94 2.86-7.55 8.25-7.55 4.33 0 7.7 3.09 7.7 7.22 0 4.31-2.72 7.78-6.49 7.78-1.26 0-2.45-.66-2.85-1.44l-.77 2.93c-.28 1.07-1.04 2.41-1.55 3.22A12 12 0 1 0 12 0Z" />
            </svg>
          </a>
          <a href="https://www.facebook.com/Miscositasymas" rel="me" aria-label="Facebook">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M13.5 22v-9h3l.45-3.5H13.5V7.27c0-1.01.28-1.7 1.73-1.7H17V2.44A24 24 0 0 0 14.42 2c-2.55 0-4.3 1.56-4.3 4.42V9.5H7.25V13h2.87v9h3.38Z" />
            </svg>
          </a>
          <a href="https://x.com/Miscositasymas" rel="me" aria-label="X">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.89-7.44L5.56 22H2.43l7.24-8.28L1.8 2h6.4l4.42 6.75L18.9 2Zm-1.1 18h1.73L7.26 3.9H5.4L17.8 20Z" />
            </svg>
          </a>
        </nav>
      </div>
    </footer>
  )
}
