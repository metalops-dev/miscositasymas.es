'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { archiveCopy, YarnBall } from '@/components/ArchiveFeedback'
import { PatternEntry, type PatternWork } from '@/components/PatternEntry'
import { DecorativeSticker, StitchedBoard } from '@/components/scrapbook'

export function PatternsInfiniteArchive({
  initialDocs,
  initialNextPage,
  category = '',
  search = '',
  patternOnly = false,
}: {
  initialDocs: PatternWork[]
  initialNextPage: number | null
  category?: string
  search?: string
  patternOnly?: boolean
}) {
  const [docs, setDocs] = useState(initialDocs)
  const [nextPage, setNextPage] = useState(initialNextPage)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)
  const fetching = useRef(false)

  async function loadNext() {
    if (fetching.current || nextPage === null) return
    fetching.current = true
    setLoading(true)
    setError(false)
    try {
      const params = new URLSearchParams({ page: String(nextPage) })
      if (category) params.set('categoria', category)
      if (search) params.set('q', search)
      if (patternOnly) params.set('patron', '1')
      const response = await fetch(`/api/patterns-archive?${params}`, { cache: 'no-store' })
      if (!response.ok) throw new Error('Unable to load patterns')
      const result: { docs: PatternWork[]; nextPage: number | null } = await response.json()
      setDocs((current) => {
        const seen = new Set(current.map((work) => work.id))
        return [...current, ...result.docs.filter((work) => !seen.has(work.id))]
      })
      setNextPage(result.nextPage)
    } catch {
      setError(true)
    } finally {
      fetching.current = false
      setLoading(false)
    }
  }

  useEffect(() => {
    if (
      !sentinel.current ||
      error ||
      nextPage === null ||
      typeof IntersectionObserver === 'undefined'
    )
      return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadNext()
      },
      { rootMargin: '600px 0px' },
    )
    observer.observe(sentinel.current)
    return () => observer.disconnect()
  })

  return (
    <>
      {docs.length ? (
        <div className="archive-results patterns-results">
          <StitchedBoard
            tone="cream"
            className={`work-grid archive-gallery${nextPage === null && !loading && !error ? ' archive-gallery--settled' : ''}`}
          >
            {docs.map((work) => (
              <PatternEntry key={work.id} work={work} />
            ))}
          </StitchedBoard>
          {nextPage === null && !loading && !error && docs.length <= 2 && (
            <DecorativeSticker
              className="archive-results__yarn patterns-results__yarn"
              src="/images/category-materials.webp"
              width={512}
              height={512}
            />
          )}
        </div>
      ) : (
        <div className="archive__empty">
          <YarnBall />
          <p>{archiveCopy.empty}</p>
          {search || category || patternOnly ? (
            <p>Prueba con otros filtros o explora todas las creaciones.</p>
          ) : null}
          <div className="archive__empty-actions">
            {(search || category || patternOnly) && (
              <Link href="/patrones-gratis">Quitar filtros</Link>
            )}
            <Link href="/portfolio">Explorar todas las creaciones</Link>
          </div>
        </div>
      )}
      <div ref={sentinel} className="archive-loader" aria-live="polite">
        {loading && (
          <span className="archive-loader__status">
            <YarnBall spinning />
            {archiveCopy.loading}
          </span>
        )}
        {error && (
          <div className="archive-loader__error">
            <YarnBall />
            <p>{archiveCopy.error}</p>
            <button type="button" onClick={() => void loadNext()}>
              Reintentar
            </button>
          </div>
        )}
        {!loading && !error && nextPage !== null && (
          <button type="button" onClick={() => void loadNext()}>
            Ver más patrones
          </button>
        )}
        {!loading && !error && nextPage === null && docs.length > 0 && (
          <span className="archive-loader__end">
            <YarnBall />
            {archiveCopy.end}
          </span>
        )}
      </div>
    </>
  )
}
