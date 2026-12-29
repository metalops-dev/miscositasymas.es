import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/JsonLd'
import { creatorSchema } from '@/utilities/structuredData'

import { FlowerSprig } from '@/components/FlowerSprig'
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
      <div className="personal-page__heading">
        <p className="eyebrow">Sobre mí</p>
        <h1>
          Detrás de cada puntada<span aria-hidden="true">.</span>
        </h1>
        <p className="personal-page__note">
          Un poquito sobre mí <span aria-hidden="true">✳</span>
        </p>
      </div>

      <section className="personal-card about-card" aria-labelledby="about-hello">
        <div className="about-card__portrait">
          <div className="about-card__photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/emar-crochet.webp"
              alt="Ilustración de Emar con un conejo de ganchillo y ovillos de lana"
              width="900"
              height="900"
            />
          </div>
          <p>
            ¡Hola! Soy Emar <span aria-hidden="true">♡</span>
          </p>
        </div>
        <div className="about-card__story">
          <p className="personal-card__label">La persona detrás del ovillo</p>
          <h2 id="about-hello">Hola, soy Emar.</h2>
          <p>
            En Mis Cositas y Más comparto mis creaciones de amigurumi, crochet y otras manualidades,
            para inspirarte en tus propios proyectos.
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
        <FlowerSprig className="personal-card__flowers" />
      </section>
      <p className="personal-page__signoff">
        Un rincón para crear e inspirarse <span aria-hidden="true">✿</span>
      </p>
    </main>
  )
}
