import Link from 'next/link'

import { WorkCard } from '@/components/WorkCard'
import { FlowerSprig } from '@/components/FlowerSprig'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const metadata = { alternates: { canonical: '/' } }

export const dynamic = 'force-dynamic'
const HIDDEN_CATEGORY_SLUGS = new Set(['sin-categoria', 'uncategorized'])

export default async function HomePage() {
  const payload = await getPayload({ config: configPromise })
  const [works, categories] = await Promise.all([
    payload.find({
      collection: 'works',
      depth: 1,
      limit: 7,
      sort: '-publishedAt,-id',
      select: { title: true, slug: true, heroImage: true, publishedAt: true, categories: true },
      where: { _status: { equals: 'published' } },
    }),
    payload.find({
      collection: 'categories',
      depth: 0,
      limit: 100,
      sort: 'title',
      select: { title: true, slug: true },
    }),
  ])

  return (
    <main>
      <section className="home-album site-shell" aria-labelledby="home-title">
        <div className="home-album__intro">
          <p className="home-album__note">
            Un álbum de creaciones <span aria-hidden="true">✳</span>
          </p>
          <h1 id="home-title">Creaciones que nacen de un ovillo.</h1>
          <p>Amigurumi, crochet y otras manualidades para descubrir e inspirarte.</p>
          <Link className="button-link" href="/portfolio">
            Explorar las creaciones
          </Link>
        </div>

        {works.docs.length > 0 ? (
          <div className="home-album__gallery" aria-label="Creaciones recientes">
            {works.docs.slice(0, 3).map((work, index) => (
              <WorkCard
                key={work.id}
                work={work}
                {...(index === 0 ? { size: '(min-width: 481px) 66vw, 100vw' } : {})}
              />
            ))}
            <div className="home-album__flowers" aria-hidden="true">
              <FlowerSprig className="home-flower-sprig" />
              <span>hecho puntada a puntada</span>
            </div>
          </div>
        ) : (
          <div className="empty-studio">
            <span className="empty-studio__face" aria-hidden="true">
              ◡̈
            </span>
            <p>El costurero se está preparando.</p>
            <small>Muy pronto aparecerán aquí todas las creaciones.</small>
          </div>
        )}
      </section>

      {works.docs.length > 3 && (
        <section className="site-shell home-works" aria-labelledby="latest-works">
          <p className="home-notebook-note" aria-hidden="true">
            Entre puntadas y recuerdos ✿
          </p>
          <div className="section-heading">
            <h2 id="latest-works">Recién salido del ovillo</h2>
            <Link className="text-link" href="/portfolio">
              Ver archivo completo
            </Link>
          </div>
          <div className="work-grid">
            {works.docs.slice(3).map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
            <FlowerSprig className="home-works__flowers home-works__flowers--top" />
            <FlowerSprig className="home-works__flowers home-works__flowers--bottom" />
          </div>
        </section>
      )}

      <section className="site-shell home-categories" aria-labelledby="categories">
        <p className="home-notebook-note" aria-hidden="true">
          Un poquito de cada cosa ♡
        </p>
        <h2 id="categories">Buscar por técnica</h2>
        <div>
          {categories.docs
            .filter((category) => !HIDDEN_CATEGORY_SLUGS.has(category.slug))
            .map((category) => (
              <Link
                key={category.id}
                href={`/portfolio?categoria=${encodeURIComponent(category.slug)}`}
              >
                {category.title}
              </Link>
            ))}
        </div>
      </section>
    </main>
  )
}
