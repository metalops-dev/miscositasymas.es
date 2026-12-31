import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

const find = vi.fn()
const draftMode = vi.fn(async () => ({ isEnabled: false }))
vi.mock('next/headers', () => ({ draftMode: () => draftMode() }))
vi.mock('@/components/LivePreviewListener', () => ({
  LivePreviewListener: () => React.createElement('span', null, 'Vista previa'),
}))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('@/components/Media', () => ({
  Media: ({ resource }: { resource: { id: number } }) =>
    React.createElement('span', null, `Foto ${resource.id}`),
}))
vi.mock('@/components/RichText', () => ({
  default: () => React.createElement('p', null, 'Historia'),
}))
vi.mock('@/components/RSSBanner', () => ({ RSSBanner: () => null }))

import { WorkPage, workMetadata } from '@/components/WorkPage'

afterEach(cleanup)

test('shows the cover once when it also appears in the gallery', async () => {
  find.mockResolvedValue({
    docs: [
      {
        title: 'Una creación',
        heroImage: { id: 1 },
        gallery: [{ image: { id: 1 } }, { image: { id: 2 } }],
        content: {},
      },
    ],
  })
  render(await WorkPage({ slug: 'una-creacion' }))

  expect(screen.getAllByText('Foto 1')).toHaveLength(1)
  expect(screen.getByText('Foto 2')).toBeTruthy()
  expect(screen.getByText('Historia')).toBeTruthy()
  expect(screen.getByRole('main').querySelector('article')).toBeTruthy()
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      draft: false,
      overrideAccess: false,
      where: { and: [{ slug: { equals: 'una-creacion' } }, { _status: { equals: 'published' } }] },
    }),
  )
})

test('renders safe external pattern links with their source and description', async () => {
  find.mockResolvedValue({
    docs: [
      {
        title: 'Patrón',
        content: {},
        patternLinks: [
          {
            id: '1',
            url: 'https://example.com/patron',
            source: 'Autora',
            description: 'En español',
          },
          { id: '2', url: 'javascript:alert(1)', source: 'Inseguro' },
          { id: '3', url: 'https://example.com/ropa', description: 'Ropa' },
        ],
      },
    ],
  })
  render(await WorkPage({ slug: 'patron-con-enlaces' }))
  const link = screen.getByRole('link', { name: 'Ver patrón gratis: En español — Autora' })
  expect(link.getAttribute('href')).toBe('https://example.com/patron')
  expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  expect(screen.getByText('En español')).toBeTruthy()
  expect(screen.getByText('Patrón de Autora')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Ver patrón gratis: Ropa' }).getAttribute('href')).toBe(
    'https://example.com/ropa',
  )
  expect(screen.queryByText('Ver todos los patrones gratis')).toBeNull()
  expect(screen.queryByText('Inseguro')).toBeNull()
})

test('shows the Instagram invitation only for a valid post or reel', async () => {
  find.mockResolvedValueOnce({
    docs: [
      { title: 'Con Instagram', content: {}, instagramUrl: 'https://www.instagram.com/p/abc/' },
    ],
  })
  render(await WorkPage({ slug: 'con-instagram' }))
  const link = screen.getByRole('link', { name: /Déjame un comentario en Instagram/ })
  expect(link.getAttribute('href')).toBe('https://www.instagram.com/p/abc/')
  expect(link.getAttribute('target')).toBe('_blank')
  expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  cleanup()
  find.mockResolvedValueOnce({
    docs: [{ title: 'Sin Instagram', content: {}, instagramUrl: 'javascript:alert(1)' }],
  })
  render(await WorkPage({ slug: 'sin-instagram' }))
  expect(screen.queryByRole('link', { name: /Déjame un comentario en Instagram/ })).toBeNull()
})

test('renders a work without a cover or gallery', async () => {
  find.mockResolvedValue({ docs: [{ title: 'Otra creación', content: {} }] })
  render(await WorkPage({ slug: 'otra-creacion' }))
  expect(screen.getByRole('heading', { name: 'Otra creación' })).toBeTruthy()
  expect(screen.queryByText('Patrón gratuito')).toBeNull()
})

test('renders clickable tags and the end marker without a pattern panel', async () => {
  find.mockResolvedValue({
    docs: [
      {
        id: 7,
        title: 'Con etiquetas',
        slug: 'con-etiquetas',
        content: {},
        tags: [{ id: 1, title: 'Osos' }],
      },
    ],
  })
  render(await WorkPage({ slug: 'con-etiquetas' }))
  expect(screen.queryByRole('heading', { name: 'Patrón gratuito' })).toBeNull()
  expect(screen.getByRole('link', { name: '#Osos' }).getAttribute('href')).toBe('/portfolio?q=Osos')
  expect(screen.getByText(/Has llegado al final del ovillo/)).toBeTruthy()
})

test('uses draft work metadata in preview mode', async () => {
  draftMode.mockResolvedValueOnce({ isEnabled: true })
  find.mockResolvedValue({ docs: [{ title: 'Borrador' }] })
  expect(await workMetadata('borrador-meta')).toMatchObject({
    title: 'Borrador',
    description: 'Descubre Borrador, una creación hecha a mano por Emar.',
    alternates: { canonical: '/borrador-meta/' },
    openGraph: { images: [{ url: expect.stringContaining('/website-template-OG.webp') }] },
  })
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      draft: true,
      overrideAccess: true,
      where: { slug: { equals: 'borrador-meta' } },
    }),
  )
})

test('renders draft works in preview mode', async () => {
  draftMode.mockResolvedValueOnce({ isEnabled: true }).mockResolvedValueOnce({ isEnabled: true })
  find.mockResolvedValue({ docs: [{ title: 'Borrador', content: {} }] })
  render(await WorkPage({ slug: 'borrador' }))

  expect(screen.getByRole('main').textContent).toContain('Borrador')
  expect(screen.getByText('Vista previa')).toBeTruthy()
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      draft: true,
      overrideAccess: true,
      where: { slug: { equals: 'borrador' } },
    }),
  )
})

test('shows only published manually selected works', async () => {
  find.mockResolvedValueOnce({
    docs: [
      {
        id: 1,
        title: 'Principal',
        content: {},
        relatedWorks: [
          { id: 2, title: 'Publicada', slug: 'publicada', _status: 'published' },
          { id: 3, title: 'Privada', slug: 'privada', _status: 'draft' },
        ],
      },
    ],
  })
  render(await WorkPage({ slug: 'principal-manual' }))
  expect(screen.getByRole('heading', { name: 'Publicada' })).toBeTruthy()
  expect(screen.queryByRole('heading', { name: 'Privada' })).toBeNull()
})

test('automatic related works query excludes the current work and drafts', async () => {
  find
    .mockResolvedValueOnce({
      docs: [{ id: 10, title: 'Principal', content: {}, relatedWorksMode: 'automatic' }],
    })
    .mockResolvedValueOnce({
      docs: [{ id: 11, title: 'Otra obra', slug: 'otra', _status: 'published' }],
    })
  render(await WorkPage({ slug: 'principal-automatica' }))
  expect(screen.getByRole('heading', { name: 'Otra obra' })).toBeTruthy()
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      collection: 'works',
      where: {
        and: [{ id: { not_equals: 10 } }, { _status: { equals: 'published' } }],
      },
    }),
  )
})
