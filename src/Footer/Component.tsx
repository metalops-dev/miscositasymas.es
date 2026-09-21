import Link from 'next/link'
import React from 'react'

export async function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-shell site-footer__inner">
        <p>Amigurumis, crochet, manualidades y más.</p>
        <Link href="/contacto">Contacto</Link>
      </div>
    </footer>
  )
}
