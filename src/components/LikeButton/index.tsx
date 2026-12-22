'use client'

import { Heart } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

type LikeState = { count: number; liked: boolean }

export function LikeButton({ collection, id }: { collection: 'works' | 'posts'; id: number }) {
  const heartRef = useRef<SVGSVGElement>(null)
  const [state, setState] = useState<LikeState | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const [retry, setRetry] = useState(0)
  const url = `/api/likes?collection=${collection}&id=${id}`

  useEffect(() => {
    const controller = new AbortController()
    setState(null)
    setError(false)
    fetch(url, { signal: controller.signal, cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error('Could not load likes')
        return response.json()
      })
      .then(setState)
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => controller.abort()
  }, [url, retry])

  async function toggle() {
    setBusy(true)
    setError(false)
    try {
      const response = await fetch(url, { method: 'POST' })
      if (!response.ok) throw new Error('Could not update like')
      const next: LikeState = await response.json()
      setState(next)
      if (
        next.liked &&
        !state?.liked &&
        heartRef.current?.animate &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        heartRef.current?.getAnimations().forEach((animation) => animation.cancel())
        heartRef.current?.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.2)', offset: 0.45 },
            { transform: 'scale(1)' },
          ],
          { duration: 240, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
        )
      }
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className="like-control">
      <button
        type="button"
        className="like-control__button"
        aria-label="Me gusta"
        aria-pressed={state?.liked ?? false}
        disabled={!state || busy}
        onClick={toggle}
      >
        <Heart
          ref={heartRef}
          size={19}
          aria-hidden="true"
          fill={state?.liked ? 'currentColor' : 'none'}
        />
        {state && <span>{state.count}</span>}
      </button>
      {error && (
        <output className="like-control__error">
          No se pudo cargar o actualizar.{' '}
          {state ? (
            'Inténtalo de nuevo.'
          ) : (
            <button type="button" onClick={() => setRetry((value) => value + 1)}>
              Reintentar
            </button>
          )}
        </output>
      )}
    </span>
  )
}
