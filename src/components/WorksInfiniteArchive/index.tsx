'use client'

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'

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
  const [ready, setReady] = useState(false)
  const [awaitingScroll, setAwaitingScroll] = useState(false)
  const restoreY = useRef<number | null>(null)
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      const key = `works-archive:${window.location.pathname}${window.location.search}`
      const saved = sessionStorage.getItem(key)
      sessionStorage.removeItem(key)
      if (saved) {
        const state = JSON.parse(saved)
        if (
          Array.isArray(state.docs) &&
          typeof state.hasNextPage === 'boolean' &&
          (state.nextPage === null || Number.isInteger(state.nextPage)) &&
          typeof state.scrollY === 'number' &&
          Number.isFinite(state.scrollY)
        ) {
          restoreY.current = state.scrollY
          setAwaitingScroll(true)
          setDocs(state.docs)
          setNextPage(state.nextPage)
          setHasNextPage(state.hasNextPage)
          return
        }
      }
    } catch {
      // Storage can be disabled or full; normal pagination still works.
    }
    setReady(true)
  }, [])

  useLayoutEffect(() => {
    if (restoreY.current === null) return
    const y = restoreY.current
    restoreY.current = null
    const frame = requestAnimationFrame(() => {
      window.scrollTo({ top: y, behavior: 'instant' })
      setReady(true)
    })
    return () => cancelAnimationFrame(frame)
  }, [docs])

  useEffect(() => {
    if (!awaitingScroll) return
    const resume = () => setAwaitingScroll(false)
    const onKeyDown = (event: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key))
        resume()
    }
    window.addEventListener('pointerdown', resume, { passive: true })
    window.addEventListener('wheel', resume, { passive: true })
    window.addEventListener('touchmove', resume, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', resume)
      window.removeEventListener('wheel', resume)
      window.removeEventListener('touchmove', resume)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [awaitingScroll])

  function savePosition(event: React.MouseEvent<HTMLDivElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element) ||
      !event.target.closest('a')
    )
      return
    try {
      const key = `works-archive:${window.location.pathname}${window.location.search}`
      sessionStorage.setItem(
        key,
        JSON.stringify({ docs, nextPage, hasNextPage, scrollY: window.scrollY }),
      )
    } catch {
      // Navigation must still work when storage is unavailable.
    }
  }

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
    if (!target || error || !ready || awaitingScroll) return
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
      <div className="work-grid" onClickCapture={savePosition}>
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
