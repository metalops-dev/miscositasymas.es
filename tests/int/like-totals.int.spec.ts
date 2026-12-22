import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { AdminViewServerProps } from 'payload'

vi.mock('@payloadcms/next/templates', () => ({
  DefaultTemplate: ({ children }: { children: React.ReactNode }) => children,
}))
vi.mock('next/navigation', () => ({
  redirect: () => {
    throw new Error('redirect')
  },
}))

import { LikeTotals } from '../../src/admin/LikeTotals'

describe('LikeTotals admin view', () => {
  it('shows liked works and posts with their totals and edit links', async () => {
    const query = vi.fn().mockResolvedValue({
      rows: [
        { id: 1, title: 'Una obra', collection: 'works', count: 3 },
        { id: 2, title: 'Una entrada', collection: 'posts', count: 1 },
      ],
    })
    const props = {
      initPageResult: {
        req: { user: { id: 1 }, payload: { db: { pool: { query } } } },
        visibleEntities: {},
      },
    } as unknown as AdminViewServerProps
    const html = renderToStaticMarkup(await LikeTotals(props))
    expect(html).toContain('/admin/collections/works/1')
    expect(html).toContain('/admin/collections/posts/2')
    expect(html).toContain('Una obra')
    expect(html).toContain('Una entrada')
    expect(html).toContain('>3<')
    expect(query).toHaveBeenCalledOnce()
  })

  it('redirects unauthenticated visitors before querying', async () => {
    const query = vi.fn()
    const props = {
      initPageResult: {
        req: { user: null, payload: { db: { pool: { query } } } },
        visibleEntities: {},
      },
    } as unknown as AdminViewServerProps
    await expect(LikeTotals(props)).rejects.toThrow('redirect')
    expect(query).not.toHaveBeenCalled()
  })
})
