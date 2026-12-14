'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'

export function RandomWorkButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const pending = useRef(false)

  async function visitRandomWork() {
    if (pending.current) return
    pending.current = true
    setLoading(true)
    setError(false)
    try {
      const response = await fetch('/api/works/random')
      if (!response.ok) throw new Error('Random work request failed')
      const result: unknown = await response.json()
      if (
        !result ||
        typeof result !== 'object' ||
        !('slug' in result) ||
        typeof result.slug !== 'string' ||
        !result.slug.trim()
      ) {
        throw new Error('Random work slug missing')
      }
      router.push(`/${encodeURIComponent(result.slug)}/`)
    } catch {
      setError(true)
    } finally {
      pending.current = false
      setLoading(false)
    }
  }

  return (
    <>
      <button
        className="random-work-button"
        type="button"
        onClick={() => void visitRandomWork()}
        disabled={loading}
      >
        {loading ? 'Buscando una cosita…' : '🎲 Sorpréndeme con una obra'}
      </button>
      {error && <p role="alert">No se ha podido encontrar una obra. Inténtalo de nuevo.</p>}
    </>
  )
}
