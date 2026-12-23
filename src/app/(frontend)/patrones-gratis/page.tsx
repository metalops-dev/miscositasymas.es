import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PatternsInfiniteArchive } from '@/components/PatternsInfiniteArchive'
import { getPatternWorks } from '@/utilities/getPatternWorks'
import { parsePage } from '@/utilities/parsePage'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export const dynamic = 'force-dynamic'

const title = 'Patrones gratis de crochet y amigurumi'
const description = 'Descubre creaciones y patrones gratis de crochet y amigurumi.'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string | string[] }>
}) {
  const page = parsePage((await searchParams).pagina)
  const canonical = page && page > 1 ? `/patrones-gratis/?pagina=${page}` : '/patrones-gratis/'
  const pageTitle = page && page > 1 ? `${title} - página ${page}` : title
  return {
    title: pageTitle,
    description,
    alternates: { canonical },
    openGraph: mergeOpenGraph({
      title: `${pageTitle} | miscositasymas`,
      description,
      url: canonical,
    }),
  }
}

export default async function PatternsPage({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string | string[] }>
}) {
  const page = parsePage((await searchParams).pagina)
  if (page === null) notFound()
  const works = await getPatternWorks(page)
  if (page > 1 && page > works.totalPages) notFound()

  return (
    <main className="archive site-shell">
      <header className="archive__header">
        <h1>Patrones gratis</h1>
        <p>
          Descubre mis creaciones con patrones gratuitos. Abre cada creación para ver sus detalles
          y, cuando esté disponible, el enlace al patrón.
        </p>
      </header>
      <PatternsInfiniteArchive
        key={page}
        initialDocs={works.docs}
        initialNextPage={works.hasNextPage ? page + 1 : null}
      />
      {(page > 1 || works.hasNextPage) && (
        <nav aria-label="Páginas de patrones gratis">
          {page > 1 && (
            <Link
              href={page === 2 ? '/patrones-gratis' : `/patrones-gratis?pagina=${page - 1}`}
              rel="prev"
            >
              Página anterior
            </Link>
          )}{' '}
          {works.hasNextPage && (
            <Link href={`/patrones-gratis?pagina=${page + 1}`} rel="next">
              Página siguiente
            </Link>
          )}
        </nav>
      )}
    </main>
  )
}
