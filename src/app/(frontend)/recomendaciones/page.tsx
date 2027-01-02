import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import { cachedQuery } from '@/utilities/dataCache'

import { DecorativeSticker, ScrapbookNote } from '@/components/scrapbook'
import { RecommendationsCatalog } from '@/components/RecommendationsCatalog'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { recommendationUrl } from '@/utilities/recommendations'

const title = 'Recomendaciones para crochet y amigurumi'
const description =
  'Una selección de materiales, herramientas y libros para acompañar tus proyectos de crochet, amigurumi y manualidades.'
const introCopy =
  'Materiales, herramientas y libros que me acompañan cuando toca sentarse con calma a tejer. Una lista sencilla para encontrar lo que necesitas sin perderte entre mil opciones.'
const categoryOrder = ['Materiales', 'Herramientas', 'Libros', 'Accesorios']

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/recomendaciones/' },
  openGraph: mergeOpenGraph({
    title: `${title} | miscositasymas`,
    description,
    url: '/recomendaciones/',
  }),
}

const getRecommendationData = cachedQuery(
  async () => {
    const payload = await getPayload({ config: configPromise })
    const [products, categories] = await Promise.all([
      payload.find({ collection: 'products', depth: 1, limit: 0, sort: 'title' }),
      payload.find({ collection: 'product-categories', depth: 0, limit: 0, sort: 'title' }),
    ])
    const imageIds = products.docs.flatMap(({ image }) => {
      if (typeof image === 'number') return [image]
      return image?.id ? [image.id] : []
    })
    const creationImageIDs: number[] = []
    if (imageIds.length > 0) {
      const works = await payload.find({
        collection: 'works',
        depth: 0,
        limit: 0,
        where: { heroImage: { in: imageIds } },
        select: { heroImage: true },
      })
      for (const work of works.docs) {
        if (typeof work.heroImage === 'number') creationImageIDs.push(work.heroImage)
      }
    }
    return { products, categories, creationImageIDs }
  },
  ['recommendations'],
  { tags: ['products', 'product-categories', 'works'], revalidate: 300 },
)

export default async function RecommendationsPage() {
  const affiliateTag = process.env.AMAZON_TAG
  const { products, categories, creationImageIDs } = await getRecommendationData()
  const creationImages = new Set(creationImageIDs)
  const items = products.docs.map((product) => {
    const category = typeof product.category === 'object' ? product.category : null
    return {
      id: String(product.id),
      title: product.title,
      description: product.description,
      category: category?.title ?? '',
      categorySlug: category?.slug ?? '',
      icon: category?.icon ?? null,
      image:
        typeof product.image === 'object' &&
        product.image?.url &&
        product.image.mimeType?.startsWith('image/') &&
        !creationImages.has(product.image.id)
          ? product.image
          : null,
      url: recommendationUrl(
        `https://www.amazon.es/dp/${encodeURIComponent(product.asin)}`,
        affiliateTag,
      ),
    }
  })

  const orderedCategories = [...categories.docs].sort((a, b) => {
    const aIndex = categoryOrder.indexOf(a.title)
    const bIndex = categoryOrder.indexOf(b.title)
    return (
      (aIndex === -1 ? categoryOrder.length : aIndex) -
        (bIndex === -1 ? categoryOrder.length : bIndex) || a.title.localeCompare(b.title, 'es')
    )
  })

  return (
    <main className="site-shell recommendations-page">
      <header className="archive__header archive-hero recommendations-hero">
        <div className="archive-hero__copy">
          <h1>Recomendaciones</h1>
          <ScrapbookNote className="archive__note recommendations-hero__aside">
            <p className="post-it-note__caption">
              Cositas que uso y recomiendo <span aria-hidden="true">♡</span>
            </p>
            <p className="post-it-note__text">{introCopy}</p>
            <DecorativeSticker
              className="archive-hero__flower"
              src="/images/crochet-flower-pink.webp"
              width={480}
              height={343}
            />
          </ScrapbookNote>
        </div>

        <div className="archive-hero__art recommendations-hero__art" aria-hidden="true">
          <DecorativeSticker
            className="recommendations-hero__plant"
            src="/images/hanging-plant.webp"
            width={573}
            height={991}
            priority
          />
          <DecorativeSticker
            className="recommendations-hero__cat"
            src="/images/gray-cat.webp"
            width={497}
            height={270}
            priority
          />
          <DecorativeSticker
            className="recommendations-hero__cup"
            src="/images/craft-cup.webp"
            width={381}
            height={441}
            priority
          />
          <DecorativeSticker
            className="recommendations-hero__yarn"
            src="/images/category-materials.webp"
            width={512}
            height={512}
          />
          <DecorativeSticker
            className="recommendations-hero__basket"
            src="/images/category-accessories.webp"
            width={512}
            height={512}
          />
        </div>
      </header>

      <RecommendationsCatalog
        items={items}
        categories={orderedCategories.map(({ title, icon }) => ({ title, icon }))}
        affiliate={Boolean(affiliateTag)}
      />
    </main>
  )
}
