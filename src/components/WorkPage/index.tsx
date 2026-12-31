import type { Metadata } from 'next'
import type { Work } from '@/payload-types'
import Link from 'next/link'
import React, { cache } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { instagramPostUrl } from '@/utilities/instagramPostUrl'

import { Media } from '@/components/Media'
import { LikeButton } from '@/components/LikeButton'
import { RSSBanner } from '@/components/RSSBanner'
import { ShareButton } from '@/components/ShareButton'
import RichText from '@/components/RichText'
import { DecorativeSticker, PolaroidCard, StitchedBoard, WashiTape } from '@/components/scrapbook'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import { JsonLd } from '@/components/JsonLd'
import { breadcrumbSchema, contentSchema } from '@/utilities/structuredData'
import { generateMeta } from '@/utilities/generateMeta'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PatternLinks, safePatternLinks } from '@/components/PatternLinks'
import { PhotoAlbum } from './PhotoAlbum'

const HERO_PHRASES = [
  'Una cosita hecha a mano',
  'Hecho con mucho cariño',
  'Entre ovillos y puntadas',
  'Un trocito de mi taller',
  'Cada puntada, una historia',
  'Creaciones que abrazan',
  'Hecho a mano, hecho con amor',
  'Un poquito de lana y magia',
  'Aquí se teje con el corazón',
  'Nacido entre hilos y sueños',
  'Pequeñas alegrías tejidas a mano',
  'Del ovillo a tus manos',
]

export async function WorkPage({ slug }: { slug: string }) {
  const { isEnabled: draft } = await draftMode()
  const work = await getWork(slug)
  if (!work) return null
  const relatedWorks =
    work.relatedWorksMode === 'automatic'
      ? (
          await (
            await getPayload({ config: configPromise })
          ).find({
            collection: 'works',
            depth: 1,
            limit: 3,
            sort: '-publishedAt',
            where: { and: [{ id: { not_equals: work.id } }, { _status: { equals: 'published' } }] },
          })
        ).docs
      : (work.relatedWorks ?? []).filter(
          (related): related is Work =>
            typeof related === 'object' && related._status === 'published',
        )

  const patternLinks = safePatternLinks(work.patternLinks)
  const instagramUrl = instagramPostUrl(work.instagramUrl)
  const categories = work.categories?.filter((category) => typeof category === 'object') ?? []
  const tags = work.tags?.filter((tag) => typeof tag === 'object') ?? []
  const heroImage = typeof work.heroImage === 'object' ? work.heroImage : null
  const gallery =
    work.gallery?.flatMap((entry) =>
      typeof entry.image === 'object' && entry.image && entry.image.id !== heroImage?.id
        ? [entry.image]
        : [],
    ) ?? []
  const hasSidebar = patternLinks.length > 0 || tags.length > 0 || Boolean(instagramUrl)
  const heroPhrase = HERO_PHRASES[Math.floor(Math.random() * HERO_PHRASES.length)]

  return (
    <main>
      {!draft && (
        <>
          <JsonLd data={contentSchema('CreativeWork', work, `/${encodeURIComponent(slug)}/`)} />
          <JsonLd
            data={breadcrumbSchema([
              { name: 'Inicio', path: '/' },
              { name: 'Portfolio', path: '/portfolio/' },
              { name: work.title, path: `/${encodeURIComponent(slug)}/` },
            ])}
          />
        </>
      )}
      <article className="work-page site-shell">
        {draft && <LivePreviewListener />}
        <Link className="work-page__back" href="/portfolio">
          ← Volver al portfolio
        </Link>
        <header className={`work-page__hero${heroImage ? ' work-page__hero--with-cover' : ''}`}>
          <div className="work-page__intro">
            <p className="work-page__label">
              {heroPhrase} <span aria-hidden="true">♡</span>
            </p>
            <h1>{work.title}</h1>
            <div className="work-page__meta">
              {(categories.length > 0 || work.publishedAt) && (
                <div className="work-page__details">
                  {categories.length > 0 && (
                    <span className="work-page__categories">
                      {categories.map((category, index) => (
                        <React.Fragment key={category.id}>
                          {index > 0 && ' · '}
                          {['sin-categoria', 'uncategorized'].includes(category.slug) ? (
                            category.title
                          ) : (
                            <Link
                              href={`/portfolio?categoria=${encodeURIComponent(category.slug)}`}
                            >
                              {category.title}
                            </Link>
                          )}
                        </React.Fragment>
                      ))}
                    </span>
                  )}
                  {work.publishedAt && (
                    <time dateTime={work.publishedAt}>
                      {new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' }).format(
                        new Date(work.publishedAt),
                      )}
                    </time>
                  )}
                </div>
              )}
              <div className="work-page__actions">
                {work._status === 'published' && <LikeButton collection="works" id={work.id} />}
                <ShareButton title={work.title} image={heroImage?.url} />
              </div>
            </div>
          </div>
          {heroImage && (
            <div className="work-page__cover">
              <figure className="work-polaroid work-polaroid--cover">
                <WashiTape variant="gingham" className="work-polaroid__tape" />
                <div className="work-polaroid__frame">
                  <Media
                    resource={heroImage}
                    className="work-polaroid__media"
                    imgClassName="work-polaroid__image"
                    priority
                    size="(min-width: 768px) 40vw, 100vw"
                  />
                  <figcaption className="work-polaroid__caption">
                    {work.title} <span aria-hidden="true">♡</span>
                  </figcaption>
                </div>
              </figure>
            </div>
          )}
          <DecorativeSticker
            className="work-page__plant"
            src="/images/hanging-plant.webp"
            width={573}
            height={991}
          />
          <DecorativeSticker
            className="work-page__basket"
            src="/images/category-accessories.webp"
            width={512}
            height={512}
            priority
          />
        </header>

        <div className={`work-page__body${hasSidebar ? '' : ' work-page__body--single'}`}>
          <div className="work-page__main">
            {gallery.length > 0 && <PhotoAlbum images={gallery} />}

            <div className="work-story">
              <div className="work-story__paper">
                <RichText
                  className="work-page__content"
                  data={work.content}
                  enableGutter={false}
                  invertInDarkMode={false}
                />
                <div className="work-story__decor">
                  <DecorativeSticker
                    className="work-story__yarn"
                    src="/images/yarn-ball.svg"
                    width={180}
                    height={100}
                  />
                  <DecorativeSticker
                    className="work-story__thread"
                    src="/images/thread-heart.svg"
                    width={300}
                    height={100}
                  />
                </div>
              </div>
            </div>
          </div>

          {hasSidebar && (
            <aside className="work-page__sidebar" aria-label="Patrón y etiquetas">
              {patternLinks.length > 0 && (
                <StitchedBoard
                  as="section"
                  tone="pink"
                  className="work-pattern-panel"
                  aria-labelledby="work-pattern-title"
                >
                  <h2 id="work-pattern-title" className="work-pattern-panel__title">
                    Patrón gratuito
                  </h2>
                  <div className="work-pattern-links">
                    <PatternLinks compact links={patternLinks} />
                  </div>
                  <DecorativeSticker
                    className="work-pattern-panel__yarn"
                    src="/images/category-materials.webp"
                    width={512}
                    height={512}
                  />
                </StitchedBoard>
              )}
              {tags.length > 0 && (
                <nav aria-label="Etiquetas" className="work-page__tags">
                  <h2 className="work-sidebar-title">Etiquetas</h2>
                  <div className="category-list work-tags">
                    {tags.map((tag) => (
                      <Link key={tag.id} href={`/portfolio?q=${encodeURIComponent(tag.title)}`}>
                        #{tag.title}
                      </Link>
                    ))}
                  </div>
                </nav>
              )}
              {instagramUrl && (
                <a
                  className="work-instagram-link"
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WashiTape variant="polka" className="work-instagram-link__tape" />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                  Déjame un comentario en Instagram
                  <ArrowUpRight aria-hidden="true" size={16} />
                  <span className="sr-only"> (abre una nueva pestaña)</span>
                  <DecorativeSticker
                    className="work-instagram-link__flower"
                    src="/images/flower-doodle.svg"
                    width={120}
                    height={120}
                  />
                </a>
              )}
            </aside>
          )}
        </div>

        {relatedWorks.length > 0 && (
          <section className="work-page__related" aria-labelledby="related-works-title">
            <h2 id="related-works-title">
              Más cositas entre ovillos <span aria-hidden="true">♡</span>
            </h2>
            <div className="work-grid">
              {relatedWorks.map((related) => (
                <PolaroidCard
                  key={related.id}
                  work={related}
                  variant="standard"
                  headingLevel="h3"
                  className="creation-card"
                />
              ))}
            </div>
          </section>
        )}
        <p className="work-page__end">
          <DecorativeSticker
            className="work-page__end-yarn"
            src="/images/yarn-ball.svg"
            width={180}
            height={100}
          />
          <span>
            Has llegado al final del ovillo <span aria-hidden="true">♡</span>
          </span>
        </p>
        <RSSBanner />
      </article>
    </main>
  )
}

export async function workMetadata(slug: string): Promise<Metadata> {
  const work = await getWork(slug)
  return work
    ? generateMeta({
        doc: work,
        path: `/${encodeURIComponent(slug)}`,
        useContentImages: true,
        description: `Descubre ${work.title}, una creación hecha a mano por Emar.`,
      })
    : {}
}

const getWork = cache(async (slug: string) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'works',
    depth: 2,
    draft,
    overrideAccess: draft,
    limit: 1,
    pagination: false,
    where: draft
      ? { slug: { equals: slug } }
      : { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
  })
  return result.docs[0] ?? null
})
