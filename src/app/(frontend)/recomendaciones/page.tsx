import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import { PostItNote } from '@/components/PostItNote'
import { RecommendationsCatalog } from '@/components/RecommendationsCatalog'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { recommendationUrl } from '@/utilities/recommendations'

const title = 'Recomendaciones para crochet y amigurumi'
const description =
  'Una selección de materiales, herramientas y libros para acompañar tus proyectos de crochet, amigurumi y manualidades.'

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

export default async function RecommendationsPage() {
  const affiliateTag = process.env.AMAZON_TAG
  const payload = await getPayload({ config: configPromise })
  const [products, categories] = await Promise.all([
    payload.find({ collection: 'products', depth: 1, limit: 0, sort: 'title' }),
    payload.find({ collection: 'product-categories', depth: 0, limit: 0, sort: 'title' }),
  ])
  const items = products.docs.map((product) => {
    const category = typeof product.category === 'object' ? product.category : null
    return {
      id: String(product.id),
      title: product.title,
      description: product.description,
      category: category?.title ?? '',
      icon: category?.icon ?? null,
      image: product.image,
      url: recommendationUrl(
        `https://www.amazon.es/dp/${encodeURIComponent(product.asin)}`,
        affiliateTag,
      ),
    }
  })

  return (
    <main className="site-shell recommendations-page">
      <header className="recommendations-hero">
        <div>
          <p className="recommendations-hero__note">Mis pequeños imprescindibles</p>
          <h1>Cositas que uso y recomiendo</h1>
          <p className="recommendations-hero__intro">
            Materiales, herramientas y libros que me acompañan cuando toca sentarse con calma a
            tejer. Una lista sencilla para encontrar lo que necesitas sin perderte entre mil
            opciones.
          </p>
        </div>
        <PostItNote className="recommendations-hero__aside">
          <p className="post-it-note__caption">con calma y sin prisa</p>
          <p className="post-it-note__text">
            Tómate tu tiempo, compara y elige lo que mejor encaje con la labor que tienes entre
            manos.
          </p>
        </PostItNote>
      </header>

      <RecommendationsCatalog
        items={items}
        categories={categories.docs.map(({ title, icon }) => ({ title, icon }))}
        affiliate={Boolean(affiliateTag)}
      />
    </main>
  )
}
