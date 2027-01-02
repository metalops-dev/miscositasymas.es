import type { Metadata } from 'next'
import Link from 'next/link'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { canonicalURL, siteConfig } from '@/utilities/siteConfig'
import { JsonLd } from '@/components/JsonLd'
import { websiteSchema } from '@/utilities/structuredData'

import {
  DecorativeSticker,
  PolaroidCard,
  ScrapbookNote,
  StitchedBoard,
} from '@/components/scrapbook'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cachedQuery } from '@/utilities/dataCache'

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

const getHomeWorks = cachedQuery(
  async () => {
    const payload = await getPayload({ config: configPromise })
    return payload.find({
      collection: 'works',
      depth: 1,
      limit: 3,
      sort: '-publishedAt,-id',
      select: { title: true, slug: true, heroImage: true, publishedAt: true, categories: true },
      where: { _status: { equals: 'published' } },
    })
  },
  ['home-works'],
  { tags: ['works'], revalidate: 300 },
)

export default async function HomePage() {
  const works = await getHomeWorks()

  return (
    <main>
      <JsonLd data={websiteSchema} />
      <section className="home-album" aria-labelledby="home-title">
        <div className="site-shell home-album__layout">
          <div className="home-scene" aria-hidden="true">
            <DecorativeSticker
              className="home-scene__plant"
              src="/images/hanging-plant.webp"
              width={573}
              height={991}
              priority
            />
            <DecorativeSticker
              className="home-scene__bookshelf"
              src="/images/bunny-bookshelf.webp"
              width={673}
              height={1100}
            />
            <DecorativeSticker
              className="home-scene__cup"
              src="/images/craft-cup.webp"
              width={381}
              height={441}
            />
            <DecorativeSticker
              className="home-scene__cat"
              src="/images/tabby-cat.webp"
              width={567}
              height={307}
            />
          </div>

          <div className="home-album__intro">
            <p className="home-album__note">
              Mis Cositas y Más <span aria-hidden="true">✿</span>
            </p>
            <h1 id="home-title">
              <span>Un rinconcito</span> <span>de sueños</span> <span>entre ovillos.</span>
            </h1>
            <ScrapbookNote className="home-album__aside">
              <p className="post-it-note__caption">
                pasa y ponte cómoda <span aria-hidden="true">♡</span>
              </p>
              <p className="post-it-note__text">{siteConfig.description}</p>
            </ScrapbookNote>
            <Link className="button-link" href="/portfolio">
              Explorar las creaciones <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="home-mobile-vignette" aria-hidden="true">
            <DecorativeSticker
              className="home-mobile-vignette__cat"
              src="/images/tabby-cat.webp"
              width={567}
              height={307}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="home-mobile-vignette__yarn"
              src="/images/yarn-ball.svg"
              alt=""
              width={180}
              height={100}
              loading="lazy"
              decoding="async"
            />
          </div>

          {works.docs.length > 0 ? (
            <StitchedBoard
              as="section"
              tone="linen"
              className="home-album__gallery"
              aria-label="Creaciones recientes"
            >
              <DecorativeSticker
                className="home-album__crochet-flower"
                src="/images/crochet-flower-pink.webp"
                width={480}
                height={343}
              />
              {works.docs.slice(0, 3).map((work, index) => (
                <PolaroidCard
                  key={work.id}
                  work={work}
                  variant={index === 0 ? 'featured' : 'compact'}
                  className={index === 0 ? 'home-album__lead' : undefined}
                />
              ))}
              <div className="home-album__flowers" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="home-flower-sprig"
                  src="/images/flower-doodle.svg"
                  alt=""
                  width={120}
                  height={120}
                  loading="lazy"
                  decoding="async"
                />
                <span>hecho puntada a puntada</span>
              </div>
            </StitchedBoard>
          ) : (
            <div className="empty-studio">
              <span className="empty-studio__face" aria-hidden="true">
                ◡̈
              </span>
              <p>El costurero se está preparando.</p>
              <small>Muy pronto aparecerán aquí todas las creaciones.</small>
            </div>
          )}
        </div>
      </section>

      <section className="site-shell home-about" aria-labelledby="home-about-title">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="home-about__banner"
          src="/images/emar-crochet-banner.webp"
          alt="Ilustración de Emar tejiendo un amigurumi entre ovillos, junto a dos gatos dormidos"
          width="2172"
          height="724"
          loading="lazy"
          decoding="async"
        />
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
      </section>
    </main>
  )
}
