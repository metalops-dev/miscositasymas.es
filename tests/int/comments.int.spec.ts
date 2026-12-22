import React from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const find = vi.fn()
const create = vi.fn()
vi.mock('payload', () => ({ getPayload: async () => ({ find, create }) }))
vi.mock('@payload-config', () => ({ default: {} }))

import { GET, POST } from '@/app/api/public-comments/route'
import { Comments as CommentsConfig } from '@/collections/Comments'
import { Comments } from '@/components/Comments'

beforeEach(() => {
  find.mockReset()
  create.mockReset()
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const request = (body: unknown) =>
  new Request('http://localhost/api/public-comments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

describe('comment moderation', () => {
  test('only authenticated users can access collection CRUD, including approval', async () => {
    for (const operation of ['create', 'read', 'update', 'delete'] as const) {
      const access = CommentsConfig.access?.[operation]
      expect(typeof access).toBe('function')
      expect(await (access as Function)({ req: { user: null } })).toBe(false)
      expect(await (access as Function)({ req: { user: { id: 1 } } })).toBe(true)
    }
  })

  test.each(['posts', 'works'])(
    'submission on published %s always stays pending despite injected fields',
    async (collection) => {
      find.mockResolvedValueOnce({ docs: [{ id: 42 }] })
      const response = await POST(
        request({
          collection,
          slug: 'test',
          name: ' Ana ',
          message: ' Hola ',
          status: 'approved',
          post: 999,
        }),
      )
      expect(response.status).toBe(201)
      expect(find).toHaveBeenCalledWith(
        expect.objectContaining({
          collection,
          overrideAccess: false,
          where: { and: [{ slug: { equals: 'test' } }, { _status: { equals: 'published' } }] },
        }),
      )
      expect(create).toHaveBeenCalledWith({
        collection: 'comments',
        data: {
          name: 'Ana',
          message: 'Hola',
          status: 'pending',
          [collection === 'posts' ? 'post' : 'work']: 42,
        },
      })
    },
  )

  test('rejects empty data and drafts or missing targets', async () => {
    expect(
      (await POST(request({ collection: 'posts', slug: 'x', name: ' ', message: 'text' }))).status,
    ).toBe(400)
    find.mockResolvedValueOnce({ docs: [] })
    expect(
      (await POST(request({ collection: 'posts', slug: 'draft', name: 'A', message: 'text' })))
        .status,
    ).toBe(404)
    expect(create).not.toHaveBeenCalled()
  })

  test('limits request bodies and requires JSON', async () => {
    expect(
      (
        await POST(
          new Request('http://localhost/api/public-comments', { method: 'POST', body: 'x' }),
        )
      ).status,
    ).toBe(415)
    expect((await POST(request({ message: 'x'.repeat(9000) }))).status).toBe(413)
  })

  test('returns only approved comments for the selected published work, exposing only public fields', async () => {
    find.mockResolvedValueOnce({ docs: [{ id: 7 }] }).mockResolvedValueOnce({
      docs: [
        { id: 1, name: 'Ana', message: 'Hola', createdAt: 'today', status: 'approved', work: 7 },
      ],
    })
    const response = await GET(
      new Request('http://localhost/api/public-comments?collection=works&slug=obra'),
    )
    expect(find).toHaveBeenLastCalledWith(
      expect.objectContaining({
        collection: 'comments',
        where: { and: [{ work: { equals: 7 } }, { status: { equals: 'approved' } }] },
      }),
    )
    expect(await response.json()).toEqual({
      docs: [{ id: 1, name: 'Ana', message: 'Hola', createdAt: 'today' }],
    })
    expect(response.headers.get('cache-control')).toBe('no-store')
  })
})

test('visitors can read comments and submit with pending confirmation', async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        docs: [{ id: 1, name: 'Ana', message: '<b>Hola</b>' }],
        hasNextPage: false,
      }),
    })
    .mockResolvedValueOnce({ ok: true })
  vi.stubGlobal('fetch', fetchMock)
  render(React.createElement(Comments, { collection: 'posts', slug: 'post' }))
  expect(await screen.findByText('<b>Hola</b>')).toBeTruthy()
  fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Juan' } })
  fireEvent.change(screen.getByLabelText('Comentario'), { target: { value: 'Gracias' } })
  fireEvent.submit(screen.getByRole('button', { name: 'Enviar comentario' }).closest('form')!)
  await waitFor(() =>
    expect(screen.getByText('Gracias. Tu comentario está pendiente de aprobación.')).toBeTruthy(),
  )
  expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toMatchObject({
    name: 'Juan',
    message: 'Gracias',
    collection: 'posts',
    slug: 'post',
  })
})

test('loads additional approved comments', async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ docs: [{ id: 1, name: 'Ana', message: 'Primero' }], hasNextPage: true }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        docs: [{ id: 2, name: 'Luis', message: 'Segundo' }],
        hasNextPage: false,
      }),
    })
  vi.stubGlobal('fetch', fetchMock)
  render(React.createElement(Comments, { collection: 'works', slug: 'obra' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Más comentarios' }))
  expect(await screen.findByText('Segundo')).toBeTruthy()
  expect(screen.getByText('Primero')).toBeTruthy()
  expect(fetchMock.mock.calls[1][0]).toContain('page=2')
})

test('retries a failed page without skipping comments', async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ docs: [{ id: 1, name: 'Ana', message: 'Primero' }], hasNextPage: true }),
    })
    .mockResolvedValueOnce({ ok: false })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        docs: [{ id: 2, name: 'Luis', message: 'Segundo' }],
        hasNextPage: false,
      }),
    })
  vi.stubGlobal('fetch', fetchMock)
  render(React.createElement(Comments, { collection: 'works', slug: 'obra' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Más comentarios' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByText('Segundo')).toBeTruthy()
  expect(screen.getByText('Primero')).toBeTruthy()
  expect(fetchMock.mock.calls[1][0]).toContain('page=2')
  expect(fetchMock.mock.calls[2][0]).toContain('page=2')
})
