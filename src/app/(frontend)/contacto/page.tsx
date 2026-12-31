import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { DecorativeSticker, ScrapbookNote } from '@/components/scrapbook'
import '../personal-pages.css'

export const metadata = {
  alternates: { canonical: '/contacto/' },
  title: 'Contacto',
  description: 'Contacto con Mis Cositas y Más.',
  openGraph: mergeOpenGraph({
    title: 'Contacto | miscositasymas',
    description: 'Contacto con Mis Cositas y Más.',
    url: '/contacto/',
  }),
}

export default function ContactPage() {
  return (
    <main className="personal-page site-shell">
      <header className="archive__header archive-hero personal-page__heading personal-page__heading--contact">
        <div className="archive-hero__copy">
          <h1>
            Hablemos pronto<span aria-hidden="true">.</span>
          </h1>
          <ScrapbookNote className="archive__note">
            <p className="post-it-note__caption">
              Una notita para ti <span aria-hidden="true">✳</span>
            </p>
          </ScrapbookNote>
        </div>
        <div
          className="archive-hero__art personal-page__scene contact-hero__scene"
          aria-hidden="true"
        >
          <DecorativeSticker
            className="contact-hero__envelope"
            src="/images/contact-envelope.webp"
            width={512}
            height={512}
            priority
          />
          <DecorativeSticker
            className="contact-hero__flower"
            src="/images/crochet-flower-pink.webp"
            width={480}
            height={343}
          />
        </div>
      </header>

      <section className="personal-card contact-card" aria-labelledby="contact-title">
        <div className="contact-card__art" aria-hidden="true">
          <span className="contact-card__doily" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="contact-card__illustration"
            src="/images/contact-envelope.webp"
            alt=""
            width={512}
            height={512}
            decoding="async"
          />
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
        <DecorativeSticker
          className="contact-card__thread"
          src="/images/thread-heart.svg"
          width={300}
          height={100}
        />
      </section>

      <div className="contact-garland" aria-hidden="true">
        <DecorativeSticker
          className="contact-garland__flower contact-garland__flower--left"
          src="/images/crochet-flower-pink.webp"
          width={480}
          height={343}
        />
        <DecorativeSticker
          className="contact-garland__flower contact-garland__flower--middle"
          src="/images/crochet-flower-pink.webp"
          width={480}
          height={343}
        />
        <DecorativeSticker
          className="contact-garland__flower contact-garland__flower--right"
          src="/images/crochet-flower-pink.webp"
          width={480}
          height={343}
        />
      </div>

      <p className="personal-page__signoff">
        <span>
          Nos encontramos por allí <span aria-hidden="true">♡</span>
        </span>
      </p>
    </main>
  )
}
