import type { Metadata } from 'next'
import Link from 'next/link'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { canonicalURL, siteConfig } from '@/utilities/siteConfig'
import { JsonLd } from '@/components/JsonLd'
import { websiteSchema } from '@/utilities/structuredData'

import { PostItNote } from '@/components/PostItNote'
import { WorkCard } from '@/components/WorkCard'
import { FlowerSprig } from '@/components/FlowerSprig'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const metadata: Metadata = {
  title: { absolute: siteConfig.homeTitle },
  description: siteConfig.description,
  alternates: { canonical: '/' },
  openGraph: mergeOpenGraph({
    title: siteConfig.homeTitle,
    description: siteConfig.description,
    url: '/',
  }),
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.homeTitle,
    description: siteConfig.description,
    images: [canonicalURL(siteConfig.defaultOgImage)],
  },
}

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayload({ config: configPromise })
  const works = await payload.find({
    collection: 'works',
    depth: 1,
    limit: 3,
    sort: '-publishedAt,-id',
    select: { title: true, slug: true, heroImage: true, publishedAt: true, categories: true },
    where: { _status: { equals: 'published' } },
  })

  return (
    <main>
      <JsonLd data={websiteSchema} />
      <section className="home-album site-shell" aria-labelledby="home-title">
        <div className="home-album__intro">
          <p className="home-album__note">
            Mis Cositas y Más <span aria-hidden="true">✿</span>
          </p>
          <h1 id="home-title">Un rinconcito de sueños entre ovillos.</h1>
          <PostItNote className="home-album__aside">
            <p className="post-it-note__caption">pasa y ponte cómoda</p>
            <p className="post-it-note__text">{siteConfig.description}</p>
          </PostItNote>
          <Link className="button-link" href="/portfolio">
            Explorar las creaciones
          </Link>
        </div>

        {works.docs.length > 0 ? (
          <div className="home-album__gallery" aria-label="Creaciones recientes">
            {works.docs.slice(0, 3).map((work, index) => (
              <WorkCard
                key={work.id}
                work={work}
                {...(index === 0 ? { size: '(min-width: 481px) 66vw, 100vw' } : {})}
              />
            ))}
            <div className="home-album__flowers" aria-hidden="true">
              <FlowerSprig className="home-flower-sprig" />
              <span>hecho puntada a puntada</span>
            </div>
          </div>
        ) : (
          <div className="empty-studio">
            <span className="empty-studio__face" aria-hidden="true">
              ◡̈
            </span>
            <p>El costurero se está preparando.</p>
            <small>Muy pronto aparecerán aquí todas las creaciones.</small>
          </div>
        )}
      </section>

      <section className="site-shell home-about" aria-labelledby="home-about-title">
        <figure className="home-about__portrait">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/emar-crochet.webp"
            alt="Ilustración de Emar con un conejo de ganchillo y ovillos de lana"
            width="900"
            height="900"
          />
          <figcaption>esta soy yo</figcaption>
        </figure>
        <div className="home-about__copy">
          <h2 id="home-about-title">¡Hola! Soy Emar</h2>
          <p>
            En Mis Cositas y Más comparto mis creaciones de amigurumi, crochet y otras manualidades,
            para inspirarte en tus propios proyectos.
          </p>
          <Link className="text-link home-about__link" href="/sobre-mi">
            Conoce más sobre mí <span aria-hidden="true">→</span>
          </Link>
        </div>
        <FlowerSprig className="home-about__flowers" />
      </section>
    </main>
  )
}
