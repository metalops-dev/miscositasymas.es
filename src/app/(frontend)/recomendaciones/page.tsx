import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import { RecommendationsCatalog } from '@/components/RecommendationsCatalog'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { recommendationUrl, type RecommendationCategory } from '@/utilities/recommendations'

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
  const products = await payload.find({
    collection: 'products',
    depth: 1,
    limit: 0,
    sort: 'title',
  })
  const items = products.docs.map((product) => ({
    id: String(product.id),
    title: product.title,
    description: product.description,
    category: product.category as RecommendationCategory,
    image: product.image,
    url: recommendationUrl(
      `https://www.amazon.es/dp/${encodeURIComponent(product.asin)}`,
      affiliateTag,
    ),
  }))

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
        <p className="recommendations-hero__aside">
          Tómate tu tiempo, compara y elige lo que mejor encaje con la labor que tienes entre manos.
        </p>
      </header>

      <RecommendationsCatalog items={items} affiliate={Boolean(affiliateTag)} />
    </main>
  )
}
