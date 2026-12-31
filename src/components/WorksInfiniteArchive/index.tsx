'use client'

import Link from 'next/link'
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { archiveCopy, YarnBall } from '@/components/ArchiveFeedback'
import { DecorativeSticker, PolaroidCard, StitchedBoard } from '@/components/scrapbook'
import type { WorkCardData } from '@/components/WorkCard'

const MAX_SAVED_LENGTH = 500_000
const MAX_SAVED_DOCS = 240
const MAX_SAVED_AGE = 30 * 60 * 1000

function isSavedWork(value: unknown): value is WorkCardData {
  if (!value || typeof value !== 'object') return false
  const work = value as Record<string, unknown>
  const hero = work.heroImage as Record<string, unknown> | number | null | undefined
  if (hero && typeof hero === 'object' && !Array.isArray(hero)) {
    const media = hero as Record<string, unknown>
    // The image loader and getMediaUrl encode these strings during rendering.
    if (typeof media.url === 'string') encodeURIComponent(media.url)
    if (typeof media.updatedAt === 'string') encodeURIComponent(media.updatedAt)
  }
  return (
    typeof work.id === 'number' &&
    Number.isSafeInteger(work.id) &&
    typeof work.title === 'string' &&
    typeof work.slug === 'string' &&
    (work.publishedAt == null ||
      (typeof work.publishedAt === 'string' && Number.isFinite(Date.parse(work.publishedAt)))) &&
    (hero == null ||
      typeof hero === 'number' ||
      (typeof hero === 'object' &&
        !Array.isArray(hero) &&
        ((typeof hero.mimeType === 'string' && hero.mimeType.includes('video')) ||
          (typeof hero.url === 'string' &&
            /^\/(?:api\/media\/file|media)\//.test(hero.url) &&
            /^\/(?:api\/media\/file|media)\//.test(
              new URL(hero.url, window.location.origin).pathname,
            ) &&
            hero.url.charCodeAt(hero.url.length - 1) > 0x20 &&
            typeof hero.width === 'number' &&
            Number.isFinite(hero.width) &&
            hero.width > 0 &&
            typeof hero.height === 'number' &&
            Number.isFinite(hero.height) &&
            hero.height > 0)) &&
        Object.entries(hero).every(
          ([key, value]) =>
            !['url', 'alt', 'mimeType', 'filename', 'updatedAt'].includes(key) ||
            value == null ||
            typeof value === 'string',
        ))) &&
    (work.categories == null ||
      (Array.isArray(work.categories) &&
        work.categories.every(
          (category: unknown) =>
            typeof category === 'number' ||
            (category !== null &&
              typeof category === 'object' &&
              !Array.isArray(category) &&
              typeof (category as { title?: unknown }).title === 'string'),
        )))
  )
}

type Props = {
  category?: string
  search?: string
  initialDocs: WorkCardData[]
  initialHasNextPage: boolean
  initialNextPage: number | null
}

export function WorksInfiniteArchive({
  category = '',
  search = '',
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
  const fetching = useRef(false)
  const initialArchive = useRef({ docs: initialDocs, nextPage: initialNextPage })

  useEffect(() => {
    try {
      const key = `works-archive:${window.location.pathname}${window.location.search}`
      const saved = sessionStorage.getItem(key)
      const initial = initialArchive.current
      sessionStorage.removeItem(key)
      if (saved && saved.length <= MAX_SAVED_LENGTH) {
        const state = JSON.parse(saved)
        if (
          state &&
          typeof state === 'object' &&
          Number.isFinite(state.savedAt) &&
          state.savedAt <= Date.now() &&
          Date.now() - state.savedAt <= MAX_SAVED_AGE &&
          Array.isArray(state.docs) &&
          state.docs.length <= MAX_SAVED_DOCS &&
          state.docs.every(isSavedWork) &&
          state.docs.length >= initial.docs.length &&
          initial.docs.every((work, index) => state.docs[index]?.id === work.id) &&
          typeof state.hasNextPage === 'boolean' &&
          (state.hasNextPage
            ? Number.isSafeInteger(state.nextPage) && state.nextPage >= (initial.nextPage ?? 2)
            : state.nextPage === null) &&
          typeof state.scrollY === 'number' &&
          Number.isFinite(state.scrollY) &&
          state.scrollY >= 0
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
      const saved = JSON.stringify({
        docs,
        nextPage,
        hasNextPage,
        scrollY: window.scrollY,
        savedAt: Date.now(),
      })
      if (docs.length <= MAX_SAVED_DOCS && saved.length <= MAX_SAVED_LENGTH) {
        sessionStorage.setItem(key, saved)
      } else {
        sessionStorage.removeItem(key)
      }
    } catch {
      // Navigation must still work when storage is unavailable.
    }
  }

  async function loadNext() {
    if (fetching.current || !hasNextPage || !nextPage) return
    fetching.current = true
    setLoading(true)
    setError(false)
    try {
      const params = new URLSearchParams({ page: String(nextPage) })
      if (category) params.set('categoria', category)
      if (search) params.set('q', search)
      const response = await fetch(`/api/works-archive?${params}`, {
        cache: error || search ? 'no-store' : 'force-cache',
      })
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
      fetching.current = false
      setLoading(false)
    }
  }

  useEffect(() => {
    const target = sentinel.current
    if (!target || error || !ready || awaitingScroll || typeof IntersectionObserver === 'undefined')
      return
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
      {docs.length === 0 && !hasNextPage && (
        <div className="archive__empty">
          <YarnBall />
          <p>{archiveCopy.empty}</p>
          {search && <p>Prueba con otra palabra o descubre todas las creaciones.</p>}
          <div className="archive__empty-actions">
            <Link href="/portfolio">Ver todas las creaciones</Link>
            {search && (
              <Link href={category ? `/portfolio?categoria=${category}` : '/portfolio'}>
                Limpiar búsqueda
              </Link>
            )}
          </div>
        </div>
      )}
      {docs.length > 0 && (
        <div className="archive-results portfolio-results">
          <StitchedBoard
            tone="cream"
            className={`work-grid archive-gallery portfolio-gallery${!awaitingScroll && !hasNextPage && !loading && !error ? ' archive-gallery--settled' : ''}`}
            onClickCapture={savePosition}
          >
            {docs.map((work) => (
              <PolaroidCard
                key={work.id}
                work={work}
                variant="standard"
                className="creation-card"
              />
            ))}
          </StitchedBoard>
          {!awaitingScroll && !hasNextPage && !loading && !error && docs.length <= 2 && (
            <DecorativeSticker
              className="archive-results__yarn"
              src="/images/category-materials.webp"
              width={512}
              height={512}
            />
          )}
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
        {!loading && !error && hasNextPage && (
          <button type="button" onClick={() => void loadNext()}>
            Ver más creaciones
          </button>
        )}
        {!loading && !error && !hasNextPage && docs.length > 0 && (
          <span className="archive-loader__end">
            <YarnBall />
            {archiveCopy.end}
          </span>
        )}
      </div>
    </>
  )
}
