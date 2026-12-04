'use client'

import React, { useEffect, useRef, useState } from 'react'

import { WorkCard, type WorkCardData } from '@/components/WorkCard'

type Props = {
  category?: string
  initialDocs: WorkCardData[]
  initialHasNextPage: boolean
  initialNextPage: number | null
}

export function WorksInfiniteArchive({
  category = '',
  initialDocs,
  initialHasNextPage,
  initialNextPage,
}: Props) {
  const [docs, setDocs] = useState(initialDocs)
  const [nextPage, setNextPage] = useState(initialNextPage)
  const [hasNextPage, setHasNextPage] = useState(initialHasNextPage)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)

  async function loadNext() {
    if (loading || !hasNextPage || !nextPage) return
    setLoading(true)
    setError(false)
    try {
      const params = new URLSearchParams({ page: String(nextPage) })
      if (category) params.set('categoria', category)
      const response = await fetch(`/api/works?${params}`, { cache: 'force-cache' })
      if (!response.ok) throw new Error('Unable to load works')
      const result = (await response.json()) as {
        docs: WorkCardData[]
        hasNextPage: boolean
        nextPage: number | null
      }
      setDocs((current) => {
        const seen = new Set(current.map((work) => work.id))
        return [...current, ...result.docs.filter((work) => !seen.has(work.id))]
      })
      setHasNextPage(result.hasNextPage)
      setNextPage(result.nextPage)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const target = sentinel.current
    if (!target || error) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadNext()
      },
      { rootMargin: '600px 0px' },
    )
    observer.observe(target)
    return () => observer.disconnect()
  })

  return (
    <>
      <div className="work-grid">
        {docs.map((work) => (
          <WorkCard key={work.id} work={work} />
        ))}
      </div>
      <div ref={sentinel} className="archive-loader" aria-live="polite">
        {loading && (
          <span className="yarn-loader">
            <span aria-hidden="true">🧶</span> Enhebrando más historias…
          </span>
        )}
        {error && (
          <div>
            <p>No se pudieron cargar más obras.</p>
            <button type="button" onClick={() => void loadNext()}>
              Reintentar
            </button>
          </div>
        )}
        {!loading && !error && hasNextPage && (
          <button type="button" onClick={() => void loadNext()}>
            Cargar más obras
          </button>
        )}
        {!hasNextPage && <span>Has llegado al principio del ovillo ♡</span>}
      </div>
    </>
  )
}
