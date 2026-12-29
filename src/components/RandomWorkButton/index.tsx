'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'

type RandomWorkButtonProps = {
  label?: string
  loadingLabel?: string
  errorLabel?: string
  patternOnly?: boolean
}

export function RandomWorkButton(props: RandomWorkButtonProps) {
  const {
    label = 'Sorpréndeme con una creación',
    loadingLabel = 'Buscando una cosita…',
    errorLabel = 'No se ha podido encontrar una obra. Inténtalo de nuevo.',
    patternOnly = false,
  } = props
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
      const response = await fetch(`/api/works/random${patternOnly ? '?patron=1' : ''}`)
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
        {loading ? loadingLabel : label}
      </button>
      {error && <p role="alert">{errorLabel}</p>}
    </>
  )
}
