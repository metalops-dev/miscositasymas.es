'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import { BookOpen, ExternalLink, Package, Scissors, Search, ShoppingBag } from 'lucide-react'

import { Media } from '@/components/Media'
import type { Product } from '@/payload-types'
import {
  filterRecommendations,
  type Recommendation,
  type RecommendationSort,
} from '@/utilities/recommendations'

export type RecommendationCatalogItem = Recommendation & { image?: Product['image'] }

const categoryIcons: Record<string, typeof Package> = {
  materiales: Package,
  herramientas: Scissors,
  libros: BookOpen,
  accesorios: ShoppingBag,
}

const iconFor = (category: string) =>
  categoryIcons[
    category
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .trim()
  ] ?? Package

const PAGE_SIZE = 6

export function RecommendationsCatalog({
  items,
  categories,
  affiliate,
}: {
  items: RecommendationCatalogItem[]
  categories: string[]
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
  const resetPagination = () => setVisible(PAGE_SIZE)

  return (
    <section className="recommendations-catalog" aria-labelledby="recomendaciones-listado">
      <div className="recommendations-catalog__heading">
        <div>
          <h2 id="recomendaciones-listado">Explora las recomendaciones</h2>
          <p>
            {filtered.length} {filtered.length === 1 ? 'recomendación' : 'recomendaciones'}
          </p>
        </div>
        <p className="recommendations-catalog__note">Hechas para disfrutar del proceso ♡</p>
      </div>

      <div className="recommendations-toolbar">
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
            placeholder="Buscar por nombre o tema"
          />
        </label>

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
        {categories.map((item) => (
          <button
            type="button"
            className="recommendations-chip"
            aria-pressed={category === item}
            key={item}
            onClick={() => {
              setCategory(item)
              resetPagination()
            }}
          >
            {item}
          </button>
        ))}
      </fieldset>

      {visibleItems.length > 0 ? (
        <div className="recommendations-grid">
          {visibleItems.map((item) => {
            const Icon = iconFor(item.category)
            const image = typeof item.image === 'object' ? item.image : null
            return (
              <article className="recommendations-card" key={item.id}>
                <div className="recommendations-card__art">
                  {image ? (
                    <Media
                      resource={image}
                      className="recommendations-card__art-media"
                      imgClassName="recommendations-card__photo"
                      size="(min-width: 64rem) 25vw, (min-width: 48rem) 50vw, 100vw"
                    />
                  ) : (
                    <Icon size={34} strokeWidth={1.5} aria-hidden="true" />
                  )}
                  <span className="recommendations-card__art-label">{item.category}</span>
                </div>
                <div className="recommendations-card__body">
                  <p className="recommendations-card__category">{item.category}</p>
                  <h3>{item.title}</h3>
                  <p className="recommendations-card__description">{item.description}</p>
                  <a
                    className="recommendations-card__link"
                    href={item.url}
                    target="_blank"
                    rel={
                      affiliate ? 'sponsored nofollow noopener noreferrer' : 'noopener noreferrer'
                    }
                  >
                    Ver opciones en Amazon
                    <ExternalLink size={16} aria-hidden="true" />
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <output className="recommendations-empty">
          {items.length === 0 ? (
            <>
              <p>Aún no hay recomendaciones publicadas.</p>
              <p>Vuelve pronto para descubrir nuevas cositas.</p>
            </>
          ) : (
            <>
              <p>No he encontrado nada con esa búsqueda.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setCategory('all')
                  resetPagination()
                }}
              >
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

      <p className="recommendations-catalog__disclosure">
        {affiliate
          ? 'Como afiliada de Amazon, puedo recibir una pequeña comisión por las compras que cumplan los requisitos, sin coste adicional para ti.'
          : 'Estos enlaces llevan a búsquedas externas de Amazon. Los precios y la disponibilidad pueden cambiar.'}
      </p>
    </section>
  )
}
