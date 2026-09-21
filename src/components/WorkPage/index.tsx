import type { Metadata } from 'next'
import Link from 'next/link'
import React, { cache } from 'react'

import { Media } from '@/components/Media'
import { RSSBanner } from '@/components/RSSBanner'
import RichText from '@/components/RichText'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export async function WorkPage({ slug }: { slug: string }) {
  const work = await getWork(slug)
  if (!work) return null

  const categories = work.categories?.filter((category) => typeof category === 'object') ?? []
  const tags = work.tags?.filter((tag) => typeof tag === 'object') ?? []
  const gallery = work.gallery?.flatMap((entry) => (typeof entry.image === 'object' ? [entry.image] : [])) ?? []

  return (
    <article className="work-page site-shell">
      <header className="work-page__header">
        <p className="eyebrow">{categories.map((category) => category.title).join(' · ') || 'Manualidades'}</p>
        <h1>{work.title}</h1>
        {work.publishedAt && <time dateTime={work.publishedAt}>{new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' }).format(new Date(work.publishedAt))}</time>}
      </header>
      <div className="love-stamp" aria-label="Hecho con amor">Hecho<br />con amor</div>
      <div className="stitched-divider" aria-hidden="true" />

      {gallery.length > 0 && (
        <div className="work-gallery">
          {gallery.map((image) => <Media key={image.id} resource={image} imgClassName="work-gallery__image" size="(min-width: 960px) 45vw, 100vw" />)}
        </div>
      )}

      <RichText className="work-page__content" data={work.content} enableGutter={false} />

      {tags.length > 0 && (
        <nav aria-label="Etiquetas" className="work-tags">
          {tags.map((tag) => <span key={tag.id}>#{tag.title}</span>)}
        </nav>
      )}
      <Link className="text-link" href="/obras">Ver todas las obras</Link>
      <RSSBanner />
    </article>
  )
}

export async function workMetadata(slug: string): Promise<Metadata> {
  const work = await getWork(slug)
  return work ? { title: work.title, description: `${work.title} | Mis Cositas y Más` } : {}
}

const getWork = cache(async (slug: string) => {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({ collection: 'works', depth: 2, limit: 1, pagination: false, where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] } })
  return result.docs[0] ?? null
})
