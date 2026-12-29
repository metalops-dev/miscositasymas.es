import type { Metadata } from 'next'

import { RecommendationsCatalog } from '@/components/RecommendationsCatalog'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { recommendations, recommendationUrl } from '@/utilities/recommendations'

const title = 'Cositas que uso y recomiendo'
const description =
  'Una selección de materiales, herramientas y libros para acompañar tus proyectos de crochet, amigurumi y manualidades.'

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

export default function RecommendationsPage() {
  const affiliateTag = process.env.AMAZON_ASSOCIATE_TAG
  const items = recommendations.map((item) => ({
    ...item,
    url: recommendationUrl(item.url, affiliateTag),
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
