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
}: {
  categories: Category[]
  category?: Category
  search: string
  basePath?: string
}) {
  const [value, setValue] = useState(search)
  const href = (slug?: string, includeSearch = true) => {
    const params = new URLSearchParams()
    if (slug) params.set('categoria', slug)
    const query = normalizeWorkSearch(value)
    if (includeSearch && query) params.set('q', query)
    const suffix = params.toString()
    return `${basePath}${suffix ? `?${suffix}` : ''}`
  }
  return (
    <>
      <h2 className="archive__filter-label">Encuentra una creación</h2>
      <search>
        <form action={basePath} className="archive__search">
          <label className="sr-only" htmlFor="work-search">
            Buscar por nombre
          </label>
          <div className="archive__search-controls">
            {category && <input type="hidden" name="categoria" value={category.slug} />}
            <input
              id="work-search"
              type="search"
              name="q"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              maxLength={100}
              placeholder="Buscar por nombre"
            />
            <button type="submit" className="button-link">
              Buscar
            </button>
            {search && <Link href={href(category?.slug, false)}>Borrar búsqueda</Link>}
          </div>
        </form>
      </search>
      {(category || search) && (
        <div className="archive__active-filters" aria-live="polite">
          <span>
            Filtrando{category ? ` por ${category.title}` : ''}
            {search ? ` con «${search}»` : ''}
          </span>
          <Link href="/portfolio">Limpiar filtros</Link>
        </div>
      )}
      <nav aria-label="Filtrar por categoría" className="category-list">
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
      </nav>
    </>
  )
}
