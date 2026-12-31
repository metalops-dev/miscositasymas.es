'use client'

import Link from 'next/link'
import { useState } from 'react'
import { normalizeWorkSearch } from '@/utilities/workArchiveSearch'

type Category = { id: number; slug: string; title: string }

export function WorkArchiveFilters({
  categories,
  category,
  search,
  basePath = '/portfolio',
  heading = '¿Qué te apetece descubrir?',
  placeholder = 'Busca una creación...',
  patternOnly = false,
  showPatternFilter = false,
}: {
  categories: Category[]
  category?: Category
  search: string
  basePath?: string
  heading?: string
  placeholder?: string
  patternOnly?: boolean
  showPatternFilter?: boolean
}) {
  const [value, setValue] = useState(search)
  const href = (slug?: string, includeSearch = true, pattern = patternOnly) => {
    const params = new URLSearchParams()
    if (slug) params.set('categoria', slug)
    const query = normalizeWorkSearch(value)
    if (includeSearch && query) params.set('q', query)
    if (pattern) params.set('patron', '1')
    const suffix = params.toString()
    return `${basePath}${suffix ? `?${suffix}` : ''}`
  }
  return (
    <>
      <h2 className="archive__filter-label">{heading}</h2>
      <search>
        <form action={basePath} className="archive__search">
          <label className="sr-only" htmlFor="work-search">
            {placeholder}
          </label>
          <div className="archive__search-controls">
            {category && <input type="hidden" name="categoria" value={category.slug} />}
            {patternOnly && <input type="hidden" name="patron" value="1" />}
            <input
              id="work-search"
              type="search"
              name="q"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              maxLength={100}
              placeholder={placeholder}
            />
            <button type="submit" className="button-link">
              Buscar
            </button>
            {search && <Link href={href(category?.slug, false)}>Borrar búsqueda</Link>}
          </div>
        </form>
      </search>
      {(category || search || patternOnly) && (
        <div className="archive__active-filters" aria-live="polite">
          <span>
            Filtrando{category ? ` por ${category.title}` : ''}
            {search ? ` con «${search}»` : ''}
            {patternOnly ? ' con patrón disponible' : ''}
          </span>
          <Link href={basePath}>Limpiar filtros</Link>
        </div>
      )}
      <nav aria-label="Filtrar creaciones" className="category-list">
        <Link aria-current={!category ? 'page' : undefined} href={href()}>
          Todo
        </Link>
        {categories.map((item) => (
          <Link
            aria-current={item.id === category?.id ? 'page' : undefined}
            key={item.id}
            href={href(item.slug)}
          >
            {item.title}
          </Link>
        ))}
        {showPatternFilter && (
          <Link
            aria-current={patternOnly ? 'true' : undefined}
            href={href(category?.slug, true, !patternOnly)}
          >
            Solo con patrón disponible
          </Link>
        )}
      </nav>
    </>
  )
}
