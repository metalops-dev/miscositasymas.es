import type { Metadata } from 'next'
import type { Post as PostDocument } from '@/payload-types'

import { RelatedPosts } from '@/blocks/RelatedPosts/Component'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import RichText from '@/components/RichText'

import { PostHero } from '@/heros/PostHero'
import { JsonLd } from '@/components/JsonLd'
import { breadcrumbSchema, contentSchema } from '@/utilities/structuredData'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { FlowerSprig } from '@/components/FlowerSprig'
import { RSSBanner } from '@/components/RSSBanner'
import { ShareButton } from '@/components/ShareButton'
import { LikeButton } from '@/components/LikeButton'

export function generateStaticParams() {
  return []
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Post({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/posts/' + decodedSlug
  const post = await queryPostBySlug({ slug: decodedSlug })

  if (!post) return <PayloadRedirects url={url} />
  const image = typeof post.heroImage === 'object' ? post.heroImage?.url : null
  const metaImage = typeof post.meta?.image === 'object' ? post.meta.image?.url : null
  const relatedPosts =
    post.relatedPostsMode === 'automatic'
      ? (
          await (
            await getPayload({ config: configPromise })
          ).find({
            collection: 'posts',
            depth: 1,
            limit: 3,
            sort: '-publishedAt',
            where: { and: [{ id: { not_equals: post.id } }, { _status: { equals: 'published' } }] },
          })
        ).docs
      : (post.relatedPosts ?? []).filter(
          (related): related is PostDocument =>
            typeof related === 'object' && related._status === 'published',
        )

  return (
    <main>
      {!draft && (
        <>
          <JsonLd
            data={contentSchema('BlogPosting', post, `/posts/${encodeURIComponent(decodedSlug)}/`)}
          />
          <JsonLd
            data={breadcrumbSchema([
              { name: 'Inicio', path: '/' },
              { name: 'Blog', path: '/blog/' },
              { name: post.title, path: `/posts/${encodeURIComponent(decodedSlug)}/` },
            ])}
          />
        </>
      )}
      <article className="post-page site-shell">
        <PageClient />

        {/* Allows redirects for valid pages too */}
        <PayloadRedirects disableNotFound url={url} />

        {draft && <LivePreviewListener />}

        <PostHero post={post} />

        <RichText className="post-page__content" data={post.content} enableGutter={false} />
        <div className="post-page__end" aria-hidden="true">
          <FlowerSprig className="post-page__end-flowers" />
          <span>Fin de la historia</span>
        </div>
        <div className="post-page__share">
          {post._status === 'published' && <LikeButton collection="posts" id={post.id} />}
          <ShareButton title={post.title} image={image || metaImage} />
        </div>
        {relatedPosts.length > 0 && (
          <section className="post-page__related" aria-labelledby="related-posts-title">
            <h2 id="related-posts-title">Más historias para leer</h2>
            <RelatedPosts docs={relatedPosts} />
          </section>
        )}
        <RSSBanner />
      </article>
    </main>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const post = await queryPostBySlug({ slug: decodedSlug })

  return generateMeta({
    doc: post,
    path: `/posts/${encodeURIComponent(decodedSlug)}`,
    useContentImages: true,
  })
}

const queryPostBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'posts',
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
