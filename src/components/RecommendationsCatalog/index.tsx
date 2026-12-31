'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import { Search } from 'lucide-react'

import { RecommendationCard, type RecommendationCardItem } from '@/components/RecommendationCard'
import { DecorativeSticker } from '@/components/scrapbook'
import { categoryIcon } from '@/utilities/categoryIcons'
import { filterRecommendations, type RecommendationSort } from '@/utilities/recommendations'

export type RecommendationCatalogItem = RecommendationCardItem

const PAGE_SIZE = 6

export function RecommendationsCatalog({
  items,
  categories,
  affiliate,
}: {
  items: RecommendationCatalogItem[]
  categories: { title: string; icon?: string | null }[]
  affiliate: boolean
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | 'all'>('all')
  const [sort, setSort] = useState<RecommendationSort>('recommended')
  const [visible, setVisible] = useState(PAGE_SIZE)
  const deferredQuery = useDeferredValue(query)

  const filtered = useMemo(
    () => filterRecommendations(items, deferredQuery, category, sort),
    [items, deferredQuery, category, sort],
  )
  const visibleItems = filtered.slice(0, visible)
  const hasFilters = query.trim().length > 0 || category !== 'all'
  const resetPagination = () => setVisible(PAGE_SIZE)
  const resetFilters = () => {
    setQuery('')
    setCategory('all')
    resetPagination()
  }

  return (
    <section className="recommendations-catalog" aria-labelledby="recomendaciones-listado">
      <h2 id="recomendaciones-listado" className="sr-only">
        Explora las recomendaciones
      </h2>

      <div className="recommendations-filters stitched-board stitched-board--pink">
        <div className="recommendations-filters__top">
          <p className="recommendations-filters__title">¿Qué estás buscando?</p>
          <form className="recommendations-searchbar" onSubmit={(event) => event.preventDefault()}>
            <label className="recommendations-search">
              <span className="sr-only">Buscar recomendaciones</span>
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  resetPagination()
                }}
                placeholder="Buscar una recomendación..."
              />
            </label>
            <button type="submit" className="recommendations-searchbar__submit">
              Buscar
            </button>
          </form>
        </div>

        <div className="recommendations-toolbar">
          <fieldset className="recommendations-categories">
            <legend className="sr-only">Filtrar por categoría</legend>
            <button
              type="button"
              className="recommendations-chip"
              aria-pressed={category === 'all'}
              onClick={() => {
                setCategory('all')
                resetPagination()
              }}
            >
              Todas
            </button>
            {categories.map((item) => {
              const Icon = categoryIcon(item.icon)
              return (
                <button
                  type="button"
                  className="recommendations-chip"
                  aria-pressed={category === item.title}
                  key={item.title}
                  onClick={() => {
                    setCategory(item.title)
                    resetPagination()
                  }}
                >
                  <Icon size={14} aria-hidden="true" />
                  {item.title}
                </button>
              )
            })}
          </fieldset>

          <label className="recommendations-sort">
            <span>Ordenar</span>
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as RecommendationSort)
                resetPagination()
              }}
            >
              <option value="recommended">Selección curada</option>
              <option value="name-asc">Nombre: A a Z</option>
              <option value="name-desc">Nombre: Z a A</option>
            </select>
          </label>
        </div>

        <div className="recommendations-meta">
          <p className="recommendations-catalog__count">
            {filtered.length} {filtered.length === 1 ? 'recomendación' : 'recomendaciones'}
          </p>
          {hasFilters && (
            <button type="button" className="recommendations-clear" onClick={resetFilters}>
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      <p className="recommendations-catalog__disclosure">
        {affiliate
          ? 'Como afiliada de Amazon, puedo recibir una pequeña comisión por las compras que cumplan los requisitos, sin coste adicional para ti.'
          : 'Estos enlaces llevan a búsquedas externas de Amazon. Los precios y la disponibilidad pueden cambiar.'}
      </p>

      <div className="recommendations-notebook stitched-board stitched-board--cream">
        {visibleItems.length > 0 ? (
          <div className="recommendations-grid">
            {visibleItems.map((item) => (
              <RecommendationCard key={item.id} item={item} affiliate={affiliate} />
            ))}
          </div>
        ) : (
          <output className="recommendations-empty">
            <DecorativeSticker
              className="recommendations-empty__art"
              src="/images/category-materials.webp"
              width={512}
              height={512}
            />
            {items.length === 0 ? (
              <>
                <p>Aún no hay recomendaciones publicadas.</p>
                <p>Vuelve pronto para descubrir nuevas cositas.</p>
              </>
            ) : (
              <>
                <p>No he encontrado nada con esa búsqueda.</p>
                <p>Prueba con otra palabra o categoría.</p>
                <button type="button" onClick={resetFilters}>
                  Limpiar filtros
                </button>
              </>
            )}
          </output>
        )}

        {visible < filtered.length && (
          <button
            type="button"
            className="recommendations-more"
            onClick={() => setVisible((current) => current + PAGE_SIZE)}
          >
            Ver más recomendaciones
          </button>
        )}

        {filtered.length > 0 && (
          <p className="recommendations-endnote">
            Más recomendaciones próximamente <span aria-hidden="true">♡</span>
          </p>
        )}
      </div>
    </section>
  )
}
