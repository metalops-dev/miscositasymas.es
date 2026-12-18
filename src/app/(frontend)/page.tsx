import type { Metadata } from 'next'
import Link from 'next/link'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { canonicalURL, siteConfig } from '@/utilities/siteConfig'
import { JsonLd } from '@/components/JsonLd'
import { websiteSchema } from '@/utilities/structuredData'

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
const HIDDEN_CATEGORY_SLUGS = new Set(['sin-categoria', 'uncategorized'])

export default async function HomePage() {
  const payload = await getPayload({ config: configPromise })
  const [works, categories] = await Promise.all([
    payload.find({
      collection: 'works',
      depth: 1,
      limit: 7,
      sort: '-publishedAt,-id',
      select: { title: true, slug: true, heroImage: true, publishedAt: true, categories: true },
      where: { _status: { equals: 'published' } },
    }),
    payload.find({
      collection: 'categories',
      depth: 0,
      limit: 100,
      sort: 'title',
      select: { title: true, slug: true },
    }),
  ])

  return (
    <main>
      <JsonLd data={websiteSchema} />
      <section className="home-album site-shell" aria-labelledby="home-title">
        <div className="home-album__intro">
          <p className="home-album__note">
            Mis Cositas y Más <span aria-hidden="true">✿</span>
          </p>
          <h1 id="home-title">Un rinconcito de sueños entre ovillos.</h1>
          <p>{siteConfig.description}</p>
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

      {works.docs.length > 3 && (
        <section className="site-shell home-works" aria-labelledby="latest-works">
          <p className="home-notebook-note" aria-hidden="true">
            Entre puntadas y recuerdos ✿
          </p>
          <div className="section-heading">
            <h2 id="latest-works">Recién salido del ovillo</h2>
            <Link className="text-link" href="/portfolio">
              Ver archivo completo
            </Link>
          </div>
          <div className="work-grid">
            {works.docs.slice(3).map((work) => (
              <WorkCard key={work.id} work={work} headingLevel="h3" />
            ))}
            <FlowerSprig className="home-works__flowers home-works__flowers--top" />
            <FlowerSprig className="home-works__flowers home-works__flowers--bottom" />
          </div>
        </section>
      )}

      <section className="site-shell home-about" aria-labelledby="home-about-title">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/emar-crochet.webp"
          alt="Ilustración de Emar con un conejo de ganchillo y ovillos de lana"
          width="900"
          height="900"
        />
        <div>
          <h2 id="home-about-title">¡Hola! Soy Emar</h2>
          <p>
            En Mis Cositas y Más comparto mis creaciones de amigurumi, crochet y otras manualidades,
            para inspirarte en tus propios proyectos.
          </p>
          <Link className="text-link" href="/sobre-mi">
            Conoce más sobre mí
          </Link>
        </div>
      </section>

      <section className="site-shell home-categories" aria-labelledby="categories">
        <p className="home-notebook-note" aria-hidden="true">
          Un poquito de cada cosa ♡
        </p>
        <h2 id="categories">Buscar por técnica</h2>
        <div>
          {categories.docs
            .filter((category) => !HIDDEN_CATEGORY_SLUGS.has(category.slug))
            .map((category) => (
              <Link
                key={category.id}
                href={`/portfolio?categoria=${encodeURIComponent(category.slug)}`}
              >
                {category.title}
              </Link>
            ))}
        </div>
      </section>
    </main>
  )
}
