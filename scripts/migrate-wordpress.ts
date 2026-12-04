/**
 * Imports the WordPress work archive and its original media into Payload.
 *
 * Run: pnpm migrate:wordpress
 * Dry run: pnpm migrate:wordpress -- --dry-run
 */

import fs from 'node:fs'
import path from 'node:path'
import configPromise from '@payload-config'
import {
  convertHTMLToLexical,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
  UploadFeature,
} from '@payloadcms/richtext-lexical'
// @ts-expect-error jsdom is installed for Payload's converter but has no bundled types.
import { JSDOM } from 'jsdom'
import { getPayload } from 'payload'

const ROOT = path.resolve(import.meta.dirname, '..')
const BACKUP = path.join(ROOT, 'backup')
const DATA = path.join(BACKUP, 'data')
const UPLOADS = path.join(BACKUP, 'wp-content', 'uploads')
const XML = path.join(BACKUP, 'miscositasymas.WordPress.2026-09-17.xml')
const DRY_RUN = process.argv.includes('--dry-run')
const RESERVED_SLUGS = new Set(['admin', 'api', 'contacto', 'obras', 'posts', 'sobre-mi'])

type LegacyWork = {
  wp_id: string
  title: string
  slug: string
  content: string
  date: string
  categories_wp_ids: string | null
  tags_wp_ids: string | null
}

type LegacyTerm = {
  wp_id: string
  name: string
  slug: string
}

type ExportFile<T> = Array<{ data?: T[] }>

function readExport<T>(name: string): T[] {
  const parsed = JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8')) as ExportFile<T>
  return parsed.find((entry) => Array.isArray(entry.data))?.data ?? []
}

function legacySlug(slug: string): string {
  try {
    return decodeURIComponent(slug)
  } catch {
    return slug
  }
}

function ids(value: string | null): string[] {
  return value?.split(',').filter(Boolean) ?? []
}

function attachmentPaths(): Map<string, string[]> {
  const items = fs.readFileSync(XML, 'utf8').match(/<item>[\s\S]*?<\/item>/g) ?? []
  const result = new Map<string, string[]>()

  for (const item of items) {
    if (!item.includes('<wp:post_type><![CDATA[attachment]]>')) continue
    const parent = /<wp:post_parent>(\d+)<\/wp:post_parent>/.exec(item)?.[1]
    const url = /<wp:attachment_url><!\[CDATA\[(.*?)\]\]><\/wp:attachment_url>/.exec(item)?.[1]
    if (!parent || !url) continue
    const sourcePath = localUploadPath(url)
    if (!sourcePath) continue
    result.set(parent, [...(result.get(parent) ?? []), sourcePath])
  }

  return result
}

function localUploadPath(url: string): string | null {
  try {
    const pathname = new URL(url).pathname
    const marker = '/wp-content/uploads/'
    const index = pathname.indexOf(marker)
    if (index < 0) return null
    return decodeURIComponent(pathname.slice(index + marker.length))
  } catch {
    return null
  }
}

function imagePathsFromHTML(html: string): string[] {
  const paths = new Set<string>()
  for (const match of html.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)) {
    const sourcePath = localUploadPath(match[1])
    if (sourcePath) paths.add(sourcePath)
  }
  return [...paths]
}

async function main() {
  const payload = await getPayload({ config: configPromise })
  const works = readExport<LegacyWork>('posts-blog.json')
  const categories = readExport<LegacyTerm>('categorias-blog.json')
  const tags = readExport<LegacyTerm>('etiquetas-blog.json')
  const attachments = attachmentPaths()

  const adapter = lexicalEditor({
    features: ({ rootFeatures }) => [
      ...rootFeatures,
      HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] }),
      UploadFeature({ collections: { media: { fields: [] } } }),
      FixedToolbarFeature(),
      InlineToolbarFeature(),
    ],
  })
  const { editorConfig } = await adapter({
    config: payload.config,
    isRoot: true,
    parentIsLocalized: false,
  })

  const existingCategories = await payload.find({
    collection: 'categories',
    limit: 1000,
    pagination: false,
    depth: 0,
  })
  const existingTags = await payload.find({
    collection: 'tags',
    limit: 1000,
    pagination: false,
    depth: 0,
  })
  const existingMedia = await payload.find({
    collection: 'media',
    limit: 1000,
    pagination: false,
    depth: 0,
  })
  const categoryIDs = new Map(existingCategories.docs.map((term) => [term.slug, term.id]))
  const tagIDs = new Map(existingTags.docs.map((term) => [term.slug, term.id]))
  const mediaIDs = new Map(
    existingMedia.docs.flatMap((media) =>
      media.sourcePath ? [[media.sourcePath, media.id] as const] : [],
    ),
  )

  for (const term of categories) {
    if (categoryIDs.has(term.slug)) continue
    if (DRY_RUN) continue
    const created = await payload.create({
      collection: 'categories',
      data: { title: term.name, slug: term.slug },
    })
    categoryIDs.set(term.slug, created.id)
  }
  for (const term of tags) {
    if (tagIDs.has(term.slug)) continue
    if (DRY_RUN) continue
    const created = await payload.create({
      collection: 'tags',
      data: { title: term.name, slug: term.slug },
    })
    tagIDs.set(term.slug, created.id)
  }

  const missingMedia = new Set<string>()
  let created = 0
  let skipped = 0

  async function upload(sourcePath: string, alt: string): Promise<number | null> {
    const existing = mediaIDs.get(sourcePath)
    if (existing) return existing
    const filePath = path.join(UPLOADS, sourcePath)
    if (!fs.existsSync(filePath)) {
      missingMedia.add(sourcePath)
      return null
    }
    if (DRY_RUN) return null
    const media = await payload.create({ collection: 'media', data: { alt, sourcePath }, filePath })
    mediaIDs.set(sourcePath, media.id)
    return media.id
  }

  for (const work of works) {
    const slug = legacySlug(work.slug)
    if (RESERVED_SLUGS.has(slug)) throw new Error(`Reserved slug in legacy content: ${slug}`)
    const existing = await payload.find({
      collection: 'works',
      limit: 1,
      pagination: false,
      overrideAccess: true,
      where: { slug: { equals: slug } },
    })
    if (existing.docs[0]) {
      skipped++
      continue
    }

    const imagePaths = [
      ...new Set([...imagePathsFromHTML(work.content), ...(attachments.get(work.wp_id) ?? [])]),
    ]
    const imageIDs = new Map<string, number>()
    for (const sourcePath of imagePaths) {
      const id = await upload(sourcePath, work.title)
      if (id) imageIDs.set(sourcePath, id)
    }

    const content = convertHTMLToLexical({
      editorConfig,
      // Inline WordPress images become the gallery. This avoids coupling imported content
      // to Payload's internal Lexical upload-node format.
      html: (work.content || '<p></p>').replace(/<img\b[^>]*>/gi, ''),
      JSDOM,
    })
    if (!DRY_RUN) {
      const gallery = [...imageIDs.values()].map((image) => ({ image }))
      await payload.create({
        collection: 'works',
        draft: false,
        context: { disableRevalidate: true },
        data: {
          title: work.title,
          slug,
          content,
          publishedAt: new Date(`${work.date.replace(' ', 'T')}Z`).toISOString(),
          categories: ids(work.categories_wp_ids)
            .map((id) => categories.find((term) => term.wp_id === id)?.slug)
            .map((termSlug) => (termSlug ? categoryIDs.get(termSlug) : undefined))
            .filter((id): id is number => typeof id === 'number'),
          tags: ids(work.tags_wp_ids)
            .map((id) => tags.find((term) => term.wp_id === id)?.slug)
            .map((termSlug) => (termSlug ? tagIDs.get(termSlug) : undefined))
            .filter((id): id is number => typeof id === 'number'),
          ...(gallery.length ? { heroImage: gallery[0].image, gallery } : {}),
          _status: 'published',
        },
      })
    }
    created++
  }

  console.log(`works: ${created} created, ${skipped} skipped`)
  console.log(`media: ${mediaIDs.size} tracked, ${missingMedia.size} missing`)
  if (missingMedia.size) console.log([...missingMedia].join('\n'))
}

void main().then(
  () => process.exit(0),
  (error) => {
    console.dir(error, { depth: null })
    process.exit(1)
  },
)
