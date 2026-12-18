import { afterEach, expect, test, vi } from 'vitest'
import { NextRequest } from 'next/server'

const find = vi.fn()
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn }))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  notFound: () => {
    throw new Error('not found')
  },
}))

import WorksArchive, { generateMetadata } from '@/app/(frontend)/portfolio/page'
import { GET } from '@/app/api/works-archive/route'

const archive = (pagina?: string | string[]) =>
  WorksArchive({ searchParams: Promise.resolve({ pagina }) })
const api = (query = '') => GET(new NextRequest(`http://localhost/api/works-archive${query}`))

afterEach(() => find.mockReset())

test.each(['', '0', '-1', '1.5', 'Infinity', 'abc', '01', '9007199254740992'])(
  'rejects invalid page %s',
  async (pagina) => {
    await expect(archive(pagina)).rejects.toThrow('not found')
    expect((await api(`?page=${encodeURIComponent(pagina)}`)).status).toBe(400)
    const meta = await generateMetadata({ searchParams: Promise.resolve({ pagina }) })
    expect(meta.alternates.canonical).toBe('/portfolio/')
    expect(find).not.toHaveBeenCalled()
  },
)

test('rejects duplicate page parameters', async () => {
  await expect(archive(['1', '2'])).rejects.toThrow('not found')
  expect((await api('?page=1&page=2')).status).toBe(400)
  expect(find).not.toHaveBeenCalled()
})

test('queries valid pages and returns matching metadata', async () => {
  find
    .mockResolvedValueOnce({ docs: [] })
    .mockResolvedValueOnce({ docs: [], totalPages: 2, hasNextPage: false })
  await archive('2')
  expect(find).toHaveBeenLastCalledWith(expect.objectContaining({ collection: 'works', page: 2 }))
  const meta = await generateMetadata({ searchParams: Promise.resolve({ pagina: '2' }) })
  expect(meta.alternates.canonical).toBe('/portfolio/?pagina=2')
  find.mockResolvedValueOnce({ docs: [], totalPages: 2, hasNextPage: false })
  expect((await api('?page=2')).status).toBe(200)
})

test('rejects pages beyond the archive', async () => {
  find.mockResolvedValueOnce({ docs: [] }).mockResolvedValueOnce({ docs: [], totalPages: 2 })
  await expect(archive('3')).rejects.toThrow('not found')
  find
    .mockResolvedValueOnce({ docs: [], totalPages: 2 })
    .mockResolvedValueOnce({ docs: [], totalPages: 2 })
  expect((await api('?page=3')).status).toBe(404)
})

test('defaults to the first page when omitted', async () => {
  find
    .mockResolvedValueOnce({ docs: [] })
    .mockResolvedValueOnce({ docs: [], totalPages: 0, hasNextPage: false })
  await archive()
  expect(find).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 }))
  find.mockResolvedValueOnce({ docs: [], totalPages: 0, hasNextPage: false })
  expect((await api()).status).toBe(200)
})

test('renders crawlable previous and next links preserving the selected category', async () => {
  const { renderToStaticMarkup } = await import('react-dom/server')
  find
    .mockResolvedValueOnce({ docs: [{ id: 4, title: 'Crochet', slug: 'crochet' }] })
    .mockResolvedValueOnce({ docs: [], totalDocs: 24, totalPages: 3, hasNextPage: true })
  const element = await WorksArchive({
    searchParams: Promise.resolve({ categoria: 'crochet', pagina: '2' }),
  })
  const html = renderToStaticMarkup(element)
  expect(html).toContain('href="/portfolio?categoria=crochet">Página anterior')
  expect(html).toContain('href="/portfolio?categoria=crochet&amp;pagina=3">Página siguiente')
})
