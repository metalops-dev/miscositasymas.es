import { createElement } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

vi.mock('@/components/Media', () => ({
  Media: ({ resource }: { resource: { url: string } }) =>
    createElement('img', { src: resource.url, alt: 'Producto' }),
}))
import { RecommendationsCatalog } from '@/components/RecommendationsCatalog'

const categories = ['Herramientas', 'Materiales', 'Accesorios', 'Libros']
const slugs = ['herramientas', 'materiales', 'accesorios', 'libros']
const files = ['tools', 'materials', 'accessories', 'books']
const items = categories.map((category, index) => ({
  id: `${index}`,
  title: `Producto ${index}`,
  description: 'Descripción',
  category,
  categorySlug: slugs[index],
  url: 'https://www.amazon.es/dp/example',
}))
afterEach(cleanup)

test('uses category slugs after sorting and for subsequent batches', () => {
  const extra = Array.from({ length: 4 }, (_, index) => ({
    ...items[index],
    id: `extra${index}`,
    title: `Extra ${index}`,
  }))
  const { container } = render(
    createElement(RecommendationsCatalog, {
      items: [...items, ...extra],
      categories: categories.map((title) => ({ title })),
      affiliate: true,
    }),
  )
  fireEvent.change(screen.getByLabelText('Ordenar'), { target: { value: 'name-desc' } })
  fireEvent.click(screen.getByRole('button', { name: 'Ver más recomendaciones' }))
  for (const card of container.querySelectorAll('.recommendations-card')) {
    const category = card.querySelector('.recommendations-card__category')!.textContent
    const index = categories.indexOf(category!)
    expect(card.querySelector('.recommendations-card__art img')?.getAttribute('src')).toBe(
      `/images/category-${files[index]}.webp`,
    )
    expect(
      within(card as HTMLElement)
        .getByRole('link')
        .getAttribute('rel'),
    ).toContain('sponsored')
  }
})

test('keeps product photos, replaces failed images, and handles search and unknown categories', () => {
  const photo = { id: 99, url: '/media/product.jpg', mimeType: 'image/jpeg' }
  const data = [
    { ...items[0], image: photo },
    { ...items[1], image: photo, url: 'https://www.amazon.es/s?k=ovillos' },
    { ...items[2], category: 'Otra categoría', categorySlug: 'desconocida' },
  ]
  const { container } = render(
    createElement(RecommendationsCatalog, {
      items: data as never,
      categories: [],
      affiliate: false,
    }),
  )
  const cards = container.querySelectorAll('.recommendations-card')
  const product = cards[0].querySelector('img')!
  expect(product.getAttribute('src')).toBe('/media/product.jpg')
  expect(cards[1].querySelector('img')?.getAttribute('src')).toBe('/images/category-materials.webp')
  expect(cards[2].querySelector('.recommendations-card__fallback')?.textContent).toBe(
    'Otra categoría',
  )
  fireEvent.error(product)
  expect(cards[0].querySelector('img')?.getAttribute('src')).toBe('/images/category-tools.webp')
})

test('labels direct and search links and offers a reset when filtered', () => {
  const data = [
    { ...items[0], url: 'https://www.amazon.es/dp/B0DUMMY0009' },
    { ...items[1], url: 'https://www.amazon.es/s?k=ovillos' },
    {
      ...items[2],
      category: 'Libros',
      categorySlug: 'libros',
      url: 'https://www.etsy.com/es/listing/123',
    },
  ]
  render(
    createElement(RecommendationsCatalog, {
      items: data as never,
      categories: [{ title: 'Herramientas' }],
      affiliate: true,
    }),
  )
  expect(screen.getByRole('link', { name: /^Ver en Amazon/ }).getAttribute('rel')).toBe(
    'sponsored noopener noreferrer',
  )
  expect(screen.getByRole('link', { name: /^Ver opciones en Amazon/ }).getAttribute('href')).toBe(
    'https://www.amazon.es/s?k=ovillos',
  )
  expect(screen.getByRole('link', { name: /^Ver en etsy\.com/ })).toBeTruthy()
  fireEvent.change(screen.getByLabelText('Buscar recomendaciones'), {
    target: { value: 'no existe' },
  })
  const resets = screen.getAllByRole('button', { name: 'Limpiar filtros' })
  expect(resets.length).toBeGreaterThan(0)
  fireEvent.click(resets[0])
  expect(screen.getAllByRole('link').length).toBeGreaterThan(0)
})
