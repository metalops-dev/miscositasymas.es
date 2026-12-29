import Link from 'next/link'

import { FlowerSprig } from '@/components/FlowerSprig'

export default function NotFound() {
  return (
    <main className="not-found-page site-shell">
      <section className="not-found-page__card">
        <p className="not-found-page__number" aria-hidden="true">
          404
        </p>
        <h1>Esta puntada se ha perdido</h1>
        <p>No encuentro la página que buscabas, pero aún hay muchas cositas por descubrir.</p>
        <div className="not-found-page__actions">
          <Link className="button-link" href="/">
            Volver al inicio
          </Link>
          <Link className="text-link" href="/portfolio">
            Explorar las creaciones →
          </Link>
        </div>
        <FlowerSprig className="not-found-page__flowers" />
      </section>
    </main>
  )
}
