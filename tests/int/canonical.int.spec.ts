import { describe, expect, it, vi } from 'vitest'

vi.mock('payload', () => ({ getPayload: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('@/components/RSSBanner', () => ({ RSSBanner: () => null }))

import { generateMeta } from '@/utilities/generateMeta'
import { getPayload } from 'payload'
import { getServerSideURL } from '@/utilities/getURL'
import { metadata as homeMetadata } from '@/app/(frontend)/page'
import { metadata as contactMetadata } from '@/app/(frontend)/contacto/page'
import { metadata as aboutMetadata } from '@/app/(frontend)/sobre-mi/page'
import { generateMetadata as blogMetadata } from '@/app/(frontend)/blog/page'
import { generateMetadata as portfolioMetadata } from '@/app/(frontend)/portfolio/page'
import { generateMetadata as postsPageMetadata } from '@/app/(frontend)/posts/page/[pageNumber]/page'

describe('canonical metadata', () => {
  it('sets independent canonical paths on static pages', () => {
    expect(homeMetadata.alternates?.canonical).toBe('/')
    expect(contactMetadata.alternates.canonical).toBe('/contacto/')
    expect(aboutMetadata.alternates?.canonical).toBe('/sobre-mi/')
  })

  it('uses the configured deployment host as metadata base', () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://preview.example')
    try {
      expect(new URL('/blog/?page=2', getServerSideURL()).href).toBe(
        'https://preview.example/blog/?page=2',
      )
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('uses the encoded document route, not the document title', async () => {
    const meta = await generateMeta({ doc: { title: 'Uno' }, path: '/posts/a%20b' })
    expect(meta.alternates?.canonical).toBe('/posts/a%20b/')
    expect(new URL(String(meta.alternates?.canonical), 'https://staging.example').href).toBe(
      'https://staging.example/posts/a%20b/',
    )
  })

  it.each([
    [undefined, '/blog/'],
    ['1', '/blog/'],
    ['2', '/blog/?page=2'],
    ['3', '/blog/?page=3'],
  ])('keeps blog page %s distinct', async (page, canonical) => {
    expect(
      (await blogMetadata({ searchParams: Promise.resolve({ page }) })).alternates.canonical,
    ).toBe(canonical)
  })

  it('preserves portfolio filters and pages', async () => {
    vi.mocked(getPayload).mockResolvedValueOnce({
      find: vi.fn().mockResolvedValue({ docs: [{ id: 1, title: 'A B', slug: 'a b' }] }),
    } as unknown as Awaited<ReturnType<typeof getPayload>>)
    const meta = await portfolioMetadata({
      searchParams: Promise.resolve({ categoria: 'a b', pagina: '2' }),
    })
    expect(meta.alternates.canonical).toBe('/portfolio/?categoria=a+b&pagina=2')
  })

  it('retains the legacy paginated posts route', async () => {
    const meta = await postsPageMetadata({ params: Promise.resolve({ pageNumber: '2' }) })
    expect(meta.alternates?.canonical).toBe('/posts/page/2/')
  })
  it('does not index unknown category filters', async () => {
    vi.mocked(getPayload).mockResolvedValueOnce({
      find: vi.fn().mockResolvedValue({ docs: [] }),
    } as unknown as Awaited<ReturnType<typeof getPayload>>)
    const meta = await portfolioMetadata({
      searchParams: Promise.resolve({ categoria: 'unknown' }),
    })
    expect(meta.alternates.canonical).toBe('/portfolio/')
    expect(meta).toMatchObject({ robots: { index: false, follow: true } })
  })
})
