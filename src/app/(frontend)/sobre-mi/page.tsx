import type { Metadata } from 'next'
import Link from 'next/link'
import { Gift, Heart, Palette, Scissors } from 'lucide-react'
import { JsonLd } from '@/components/JsonLd'
import { creatorSchema } from '@/utilities/structuredData'

import { DecorativeSticker, ScrapbookNote, WashiTape } from '@/components/scrapbook'
import { SocialLinks } from '@/components/SocialLinks'
import '../personal-pages.css'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export const metadata: Metadata = {
  alternates: { canonical: '/sobre-mi/' },
  title: 'Sobre Emar',
  openGraph: mergeOpenGraph({
    title: 'Sobre Emar | miscositasymas',
    description:
      'Conoce a Emar y descubre Mis Cositas y Más, un espacio de amigurumi, crochet y manualidades.',
    url: '/sobre-mi/',
  }),
  description:
    'Conoce a Emar y descubre Mis Cositas y Más, un espacio de amigurumi, crochet y manualidades.',
}

export default function AboutPage() {
  return (
    <main className="personal-page site-shell">
      <JsonLd data={creatorSchema} />
      <header className="archive__header archive-hero personal-page__heading personal-page__heading--about">
        <div className="archive-hero__copy">
          <h1>
            Detrás de cada puntada<span aria-hidden="true">.</span>
          </h1>
          <ScrapbookNote className="archive__note">
            <p className="post-it-note__caption">
              Un poquito sobre mí <span aria-hidden="true">✳</span>
            </p>
          </ScrapbookNote>
        </div>
        <div
          className="archive-hero__art personal-page__scene about-hero__scene"
          aria-hidden="true"
        >
          <DecorativeSticker
            className="about-hero__plant"
            src="/images/hanging-plant.webp"
            width={573}
            height={991}
            priority
          />
          <DecorativeSticker
            className="about-hero__shelf"
            src="/images/bunny-bookshelf.webp"
            width={673}
            height={1100}
            priority
          />
          <DecorativeSticker
            className="about-hero__cat"
            src="/images/gray-cat.webp"
            width={497}
            height={270}
          />
        </div>
      </header>

      <section className="personal-card about-card" aria-labelledby="about-hello">
        <div className="about-card__grid">
          <div className="about-card__portrait">
            <WashiTape variant="gingham" className="about-card__tape" />
            <div className="about-card__photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/emar-crochet.webp"
                alt="Ilustración de Emar con un conejo de ganchillo y ovillos de lana"
                width="900"
                height="900"
              />
            </div>
            <p className="about-card__caption">
              ¡Hola! Soy Emar <span aria-hidden="true">♡</span>
            </p>
            <DecorativeSticker
              className="about-card__cat"
              src="/images/gray-cat.webp"
              width={497}
              height={270}
            />
          </div>
          <div className="about-card__story">
            <p className="personal-card__label">La persona detrás del ovillo</p>
            <h2 id="about-hello">Hola, soy Emar.</h2>
            <p>
              En Mis Cositas y Más comparto mis creaciones de amigurumi, crochet y otras
              manualidades, para inspirarte en tus propios proyectos.
            </p>
            <div className="personal-card__tags" aria-label="Mis creaciones">
              <span>Amigurumi</span>
              <span>Crochet</span>
              <span>Manualidades</span>
            </div>
            <Link className="button-link" href="/portfolio">
              Descubrir las creaciones <span aria-hidden="true">↗</span>
            </Link>
            <SocialLinks />
          </div>
        </div>

        <section className="about-find" aria-labelledby="about-find-title">
          <h2 id="about-find-title" className="about-find__title">
            ¿Qué encontrarás aquí?
          </h2>
          <ul className="about-find__list">
            <li>
              <Link className="about-find__row" href="/portfolio">
                <span className="about-find__icon" aria-hidden="true">
                  <Palette size={20} strokeWidth={1.8} />
                </span>
                <span className="about-find__copy">
                  <strong>Mis creaciones</strong>
                  <span>Proyectos tejidos con mucho cariño.</span>
                </span>
              </Link>
            </li>
            <li>
              <Link className="about-find__row" href="/patrones-gratis">
                <span className="about-find__icon" aria-hidden="true">
                  <Scissors size={20} strokeWidth={1.8} />
                </span>
                <span className="about-find__copy">
                  <strong>Patrones gratis</strong>
                  <span>Diseños para tejer a tu ritmo.</span>
                </span>
              </Link>
            </li>
            <li>
              <Link className="about-find__row" href="/recomendaciones">
                <span className="about-find__icon" aria-hidden="true">
                  <Gift size={20} strokeWidth={1.8} />
                </span>
                <span className="about-find__copy">
                  <strong>Recomendaciones</strong>
                  <span>Materiales, herramientas y libros.</span>
                </span>
              </Link>
            </li>
            <li>
              <div className="about-find__row">
                <span className="about-find__icon" aria-hidden="true">
                  <Heart size={20} strokeWidth={1.8} />
                </span>
                <span className="about-find__copy">
                  <strong>Y mucha inspiración</strong>
                  <span>Ideas y cositas bonitas del mundo del crochet.</span>
                </span>
              </div>
            </li>
          </ul>
        </section>

        <DecorativeSticker
          className="about-card__flower"
          src="/images/crochet-flower-pink.webp"
          width={480}
          height={343}
        />
        <DecorativeSticker
          className="about-card__yarn"
          src="/images/yarn-ball.svg"
          width={180}
          height={100}
        />
      </section>

      <p className="personal-page__signoff">
        <DecorativeSticker
          className="personal-page__signoff-flower"
          src="/images/flower-doodle.svg"
          width={120}
          height={120}
        />
        <span>
          Gracias por estar aquí <span aria-hidden="true">♡</span>
        </span>
        <DecorativeSticker
          className="personal-page__signoff-flower personal-page__signoff-flower--flip"
          src="/images/flower-doodle.svg"
          width={120}
          height={120}
        />
      </p>
    </main>
  )
}
