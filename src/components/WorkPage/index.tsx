import type { Metadata } from 'next'
import type { Work } from '@/payload-types'
import Link from 'next/link'
import { Nunito } from 'next/font/google'
import React, { cache } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { instagramPostUrl } from '@/utilities/instagramPostUrl'

import { FlowerSprig } from '@/components/FlowerSprig'
import { Media } from '@/components/Media'
import { LikeButton } from '@/components/LikeButton'
import { RSSBanner } from '@/components/RSSBanner'
import { ShareButton } from '@/components/ShareButton'
import RichText from '@/components/RichText'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import { JsonLd } from '@/components/JsonLd'
import { contentSchema } from '@/utilities/structuredData'
import { generateMeta } from '@/utilities/generateMeta'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { WorkCard } from '@/components/WorkCard'
import { PatternLinks, safePatternLinks } from '@/components/PatternLinks'

const nunito = Nunito({ subsets: ['latin'], display: 'swap' })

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

  return (
    <main>
      {!draft && (
        <JsonLd data={contentSchema('CreativeWork', work, `/${encodeURIComponent(slug)}/`)} />
      )}
      <article className="work-page site-shell">
        {draft && <LivePreviewListener />}
        <Link className="work-page__back" href="/portfolio">
          ← Volver al portfolio
        </Link>
        <header className={`work-page__header${heroImage ? ' work-page__header--with-image' : ''}`}>
          <div className="work-page__intro">
            <h1 className={nunito.className}>{work.title}</h1>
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
            <Media
              resource={heroImage}
              imgClassName="work-page__hero-image"
              priority
              size="(min-width: 768px) 45vw, 100vw"
            />
          )}
        </header>

        {gallery.length > 0 && (
          <div className="work-gallery">
            {gallery.map((image) => (
              <Media
                key={image.id}
                resource={image}
                imgClassName="work-gallery__image"
                size="(min-width: 960px) 45vw, 100vw"
              />
            ))}
          </div>
        )}

        <div className="work-story">
          <div className="work-story__paper">
            <RichText
              className={`work-page__content ${nunito.className}`}
              data={work.content}
              enableGutter={false}
              invertInDarkMode={false}
            />
            <FlowerSprig className="work-story__flowers" />
          </div>
          {patternLinks.length > 0 && (
            <div className="work-pattern-links">
              <PatternLinks compact links={patternLinks} />
            </div>
          )}
          {instagramUrl && (
            <a
              className="work-instagram-link"
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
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
            </a>
          )}
          {tags.length > 0 && (
            <nav aria-label="Etiquetas" className="work-tags">
              {tags.map((tag) => (
                <span key={tag.id}>#{tag.title}</span>
              ))}
            </nav>
          )}
          <Link className="text-link" href="/portfolio">
            Ver portfolio
          </Link>
        </div>
        {relatedWorks.length > 0 && (
          <section className="work-page__related" aria-labelledby="related-works-title">
            <h2 id="related-works-title">Más creaciones</h2>
            <div className="work-grid">
              {relatedWorks.map((related) => (
                <WorkCard
                  key={related.id}
                  work={related}
                  headingLevel="h3"
                  size="(min-width: 48rem) 16rem, (max-width: 24rem) 100vw, 50vw"
                />
              ))}
            </div>
          </section>
        )}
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
