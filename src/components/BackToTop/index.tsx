'use client'

import React, { useEffect, useState } from 'react'

export function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      aria-label="Volver arriba"
      className="back-to-top"
      type="button"
      onClick={() => {
        document.querySelector<HTMLAnchorElement>('.skip-link')?.focus({ preventScroll: true })
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
        })
      }}
    >
      <span aria-hidden="true">↑</span>
      <i aria-hidden="true" />
    </button>
  )
}
