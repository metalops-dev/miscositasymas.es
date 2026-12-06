'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function RandomWorkButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function visitRandomWork() {
    if (loading) return
    setLoading(true)
    try {
      const response = await fetch('/api/works/random')
      if (!response.ok) return
      const result = await response.json() as { slug?: string }
      if (result.slug) router.push(`/${encodeURIComponent(result.slug)}/`)
    } finally {
      setLoading(false)
    }
  }

  return <button className="random-work-button" type="button" onClick={() => void visitRandomWork()} disabled={loading}>{loading ? 'Buscando una cosita…' : '🎲 Sorpréndeme con una obra'}</button>
}
