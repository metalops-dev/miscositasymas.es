import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { FlowerSprig } from '@/components/FlowerSprig'
import '../personal-pages.css'

export const metadata = {
  alternates: { canonical: '/contacto/' },
  title: 'Contacto',
  description: 'Contacto con Mis Cositas y Más.',
  openGraph: mergeOpenGraph({
    title: 'Contacto | Mis Cositas y Más',
    description: 'Contacto con Mis Cositas y Más.',
    siteName: 'Mis Cositas y Más',
    url: '/contacto',
  }),
}

export default function ContactPage() {
  return (
    <main className="personal-page site-shell">
      <div className="personal-page__heading">
        <p className="eyebrow">Contacto</p>
        <h1>
          Hablemos pronto<span aria-hidden="true">.</span>
        </h1>
        <p className="personal-page__note">
          Una notita para ti <span aria-hidden="true">✳</span>
        </p>
      </div>

      <section className="personal-card contact-card" aria-labelledby="contact-title">
        <div className="contact-card__letter" aria-hidden="true">
          <span>♡</span>
          <span>para ti</span>
        </div>
        <div className="contact-card__content">
          <p className="personal-card__label">Sigamos en contacto</p>
          <h2 id="contact-title">¡Hola de nuevo!</h2>
          <p>Puedes encontrarme en Instagram y enviarme un mensaje por allí.</p>
          <a className="button-link" href="https://www.instagram.com/miscositasymas/">
            Visitar Instagram <span aria-hidden="true">↗</span>
          </a>
          <p className="contact-card__handle">@miscositasymas</p>
        </div>
        <FlowerSprig className="personal-card__flowers" />
      </section>
      <p className="personal-page__signoff">
        Nos encontramos por allí <span aria-hidden="true">♡</span>
      </p>
    </main>
  )
}
