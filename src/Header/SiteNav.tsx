'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Heart, House, LibraryBig, Menu, NotebookPen, Scissors, X } from 'lucide-react'

const NAV_ITEMS = [
  { href: '/portfolio', label: 'Portfolio', Icon: House },
  { href: '/patrones-gratis', label: 'Patrones gratis', Icon: Scissors },
  { href: '/recomendaciones', label: 'Recomendaciones', Icon: LibraryBig },
  { href: '/blog', label: 'Blog', Icon: NotebookPen },
  { href: '/sobre-mi', label: 'Sobre mí', Icon: Heart },
]

export function SiteNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  const isCurrent = (href: string) => Boolean(pathname?.startsWith(href))

  return (
    <>
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="site-nav"
        aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
      </button>
      <nav
        id="site-nav"
        aria-label="Principal"
        className={open ? 'site-nav site-nav--open' : 'site-nav'}
      >
        {NAV_ITEMS.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isCurrent(href) ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </>
  )
}
