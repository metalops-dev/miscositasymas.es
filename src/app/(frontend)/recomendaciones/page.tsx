import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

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
        <aside className="recommendations-hero__aside">
          <p className="recommendations-hero__aside-note">con calma y sin prisa</p>
          <p>
            Tómate tu tiempo, compara y elige lo que mejor encaje con la labor que tienes entre
            manos.
          </p>
          <svg
            className="recommendations-hero__aside-hearts"
            viewBox="0 0 110 76"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 68C16 64 28 58 39 48"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="3 5"
            />
            <path
              d="M50 84C20 62 10 46 10 32C10 18 22 10 34 10C42 10 47 14 50 21C53 14 58 10 66 10C78 10 90 18 90 32C90 46 80 62 50 84Z"
              transform="translate(38 14) rotate(-8 50 50) scale(0.42)"
              fill="var(--paper)"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d="M50 84C20 62 10 46 10 32C10 18 22 10 34 10C42 10 47 14 50 21C53 14 58 10 66 10C78 10 90 18 90 32C90 46 80 62 50 84Z"
              transform="translate(82 42) rotate(8 50 50) scale(0.2)"
              fill="var(--berry)"
            />
          </svg>
        </aside>
      </header>

      <RecommendationsCatalog
        items={items}
        categories={categories.docs.map(({ title, icon }) => ({ title, icon }))}
        affiliate={Boolean(affiliateTag)}
      />
    </main>
  )
}
