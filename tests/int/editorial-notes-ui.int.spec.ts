import { createElement } from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ id: undefined as number | undefined, collectionSlug: 'posts' }))
vi.mock('@payloadcms/ui', () => ({
  useAuth: () => ({ user: { id: 1 } }),
  useConfig: () => ({ config: { routes: { api: '/api', admin: '/admin' } } }),
  useDocumentInfo: () => state,
  useForm: () => ({
    formRef: { current: null },
    getData: () => ({ title: 'Borrador' }),
    setDisabled: vi.fn(),
    setModified: vi.fn(),
  }),
}))
import { EditorialNotes } from '@/admin/EditorialNotes'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('editorial notes sidebar', () => {
  it('retries an uncertain draft creation using the same request', async () => {
    state.id = undefined
    state.collectionSlug = 'posts'
    const fetch = vi.fn().mockRejectedValue(new Error('lost response'))
    vi.stubGlobal('fetch', fetch)
    render(createElement(EditorialNotes))
    const input = screen.getByLabelText('Nueva nota') as HTMLTextAreaElement
    fireEvent.change(input, { target: { value: 'Primera nota' } })
    fireEvent.click(screen.getByText('Añadir nota'))
    await screen.findByText(/No se pudo confirmar el guardado/)
    expect(input.value).toBe('Primera nota')
    expect(input.readOnly).toBe(true)
    fireEvent.click(screen.getByText('Reintentar guardado'))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    expect(fetch.mock.calls[0][1].body).toBe(fetch.mock.calls[1][1].body)
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
      collection: 'posts',
      body: 'Primera nota',
      data: { title: 'Borrador' },
    })
  })

  it('locks the input until an in-flight save and reload finish', async () => {
    state.id = 5
    state.collectionSlug = 'posts'
    let resolveSave!: (value: { ok: boolean }) => void
    const save = new Promise<{ ok: boolean }>((resolve) => {
      resolveSave = resolve
    })
    const fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ docs: [], hasNextPage: false }) })
      .mockReturnValueOnce(save)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ docs: [], hasNextPage: false }) })
    vi.stubGlobal('fetch', fetch)
    render(createElement(EditorialNotes))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1))
    const input = screen.getByLabelText('Nueva nota') as HTMLTextAreaElement
    fireEvent.change(input, { target: { value: 'Texto pendiente' } })
    fireEvent.click(screen.getByText('Añadir nota'))
    expect(input.disabled).toBe(true)
    expect(input.value).toBe('Texto pendiente')
    resolveSave({ ok: true })
    await waitFor(() => expect(input.disabled).toBe(false))
    expect(input.value).toBe('')
  })

  it('preserves saved input on reload failure and retries only the reload', async () => {
    state.id = 5
    state.collectionSlug = 'posts'
    const fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ docs: [], hasNextPage: false }) })
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ docs: [], hasNextPage: false }) })
    vi.stubGlobal('fetch', fetch)
    render(createElement(EditorialNotes))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1))
    const input = screen.getByLabelText('Nueva nota') as HTMLTextAreaElement
    fireEvent.change(input, { target: { value: 'Nota guardada' } })
    fireEvent.click(screen.getByText('Añadir nota'))
    await screen.findByText(/La nota se guardó, pero no se pudo recargar/)
    expect(input.value).toBe('Nota guardada')
    expect(input.readOnly).toBe(true)
    expect((screen.getByText('Añadir nota') as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getByText('Recargar conversación'))
    await waitFor(() => expect(input.value).toBe(''))
    expect(fetch).toHaveBeenCalledTimes(4)
    expect(fetch.mock.calls.filter(([, options]) => options?.method === 'POST')).toHaveLength(1)
  })

  it.each(['posts', 'works'])('loads and adds notes for saved %s only', async (collection) => {
    state.id = 5
    state.collectionSlug = collection
    const fetch = vi.fn(async (_url: string, options?: RequestInit) => ({
      ok: true,
      json: async () => (options?.method === 'POST' ? {} : { docs: [], hasNextPage: false }),
    }))
    vi.stubGlobal('fetch', fetch)
    render(createElement(EditorialNotes))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1))
    const field = collection === 'posts' ? 'post' : 'work'
    expect(String(fetch.mock.calls[0][0])).toContain(`where%5B${field}%5D%5Bequals%5D=5`)
    expect(String(fetch.mock.calls[0][0])).toContain('sort=createdAt%2Cid')
    fireEvent.change(screen.getByLabelText('Nueva nota'), { target: { value: 'Una nota' } })
    fireEvent.click(screen.getByText('Añadir nota'))
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3))
    expect(JSON.parse(fetch.mock.calls[1][1]!.body as string)).toEqual({
      body: 'Una nota',
      [field]: 5,
    })
  })
})
