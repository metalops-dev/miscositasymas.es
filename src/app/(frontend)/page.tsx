import Link from 'next/link'

import { WorkCard } from '@/components/WorkCard'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'
const HIDDEN_CATEGORY_SLUGS = new Set(['sin-categoria', 'uncategorized'])

export default async function HomePage() {
  const payload = await getPayload({ config: configPromise })
  const [works, categories] = await Promise.all([
    payload.find({ collection: 'works', depth: 1, limit: 8, sort: '-publishedAt,-id', select: { title: true, slug: true, heroImage: true, publishedAt: true, categories: true }, where: { _status: { equals: 'published' } } }),
    payload.find({ collection: 'categories', depth: 0, limit: 100, sort: 'title', select: { title: true, slug: true } }),
  ])

  return (
    <main>
      <section className="home-intro site-shell">
        <div className="home-intro__copy">
          <p className="eyebrow">Amigurumis, crochet, manualidades y más</p>
          <h1>Una madeja de pequeñas historias.</h1>
          <p>Creaciones tejidas punto a punto, para mirar despacio, inspirarse y volver a hacer.</p>
          <Link className="button-link" href="/obras">Entrar al costurero</Link>
        </div>
        <div aria-hidden="true" className="yarn-orbit">
          <span className="yarn-orbit__ball" />
          <span className="yarn-orbit__thread" />
          <span className="yarn-orbit__star yarn-orbit__star--one">✦</span>
          <span className="yarn-orbit__star yarn-orbit__star--two">✦</span>
        </div>
      </section>

      <section className="site-shell home-works" aria-labelledby="latest-works">
        <div className="section-heading">
          <h2 id="latest-works">Recién salido del ovillo</h2>
          <Link className="text-link" href="/obras">Ver archivo completo</Link>
        </div>
        <div className="work-grid">
          {works.docs.length > 0 ? works.docs.map((work) => <WorkCard key={work.id} work={work} />) : (
            <div className="empty-studio">
              <span className="empty-studio__face" aria-hidden="true">◡̈</span>
              <p>El costurero se está preparando.</p>
              <small>Muy pronto aparecerán aquí todas las creaciones.</small>
            </div>
          )}
        </div>
      </section>

      <section className="site-shell home-categories" aria-labelledby="categories">
        <h2 id="categories">Buscar por técnica</h2>
        <div>
          {categories.docs.filter((category) => !HIDDEN_CATEGORY_SLUGS.has(category.slug)).map((category) => <Link key={category.id} href={`/obras?categoria=${encodeURIComponent(category.slug)}`}>{category.title}</Link>)}
        </div>
      </section>
    </main>
  )
}
