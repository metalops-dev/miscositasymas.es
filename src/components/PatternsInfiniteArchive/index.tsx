'use client'

import { useEffect, useRef, useState } from 'react'
import { PatternEntry, type PatternWork } from '@/components/PatternEntry'

export function PatternsInfiniteArchive({
  initialDocs,
  initialNextPage,
  category = '',
  search = '',
}: {
  initialDocs: PatternWork[]
  initialNextPage: number | null
  category?: string
  search?: string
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
        <div className="work-grid">
          {docs.map((work) => (
            <PatternEntry key={work.id} work={work} />
          ))}
        </div>
      ) : (
        <p>
          {search || category
            ? 'No hay creaciones con patrones que coincidan con los filtros.'
            : 'Todavía no hay patrones disponibles.'}
        </p>
      )}
      <div ref={sentinel} className="archive-loader" aria-live="polite">
        {loading && <span>Enhebrando más patrones…</span>}
        {error && <p>No se pudieron cargar más patrones.</p>}
        {!loading && nextPage !== null && (
          <button type="button" onClick={() => void loadNext()}>
            {error ? 'Reintentar' : 'Cargar más patrones'}
          </button>
        )}
        {nextPage === null && docs.length > 0 && <span>Has llegado al principio del ovillo ♡</span>}
      </div>
    </>
  )
}
