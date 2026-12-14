import type { PayloadRequest } from 'payload'
import { afterEach, expect, test, vi } from 'vitest'

import { Works } from '@/collections/Works'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'

const req = {} as PayloadRequest

afterEach(() => vi.unstubAllEnvs())

test('generates root work previews while preserving page and post paths', () => {
  vi.stubEnv('PREVIEW_SECRET', 'preview secret')
  for (const [collection, path] of [
    ['works', '/creaci%C3%B3n%20%26%20m%C3%A1s'],
    ['pages', '/creaci%C3%B3n%20%26%20m%C3%A1s'],
    ['posts', '/posts/creaci%C3%B3n%20%26%20m%C3%A1s'],
  ] as const) {
    const url = generatePreviewPath({ collection, slug: 'creación & más', req })
    const parsed = new URL(url!, 'http://localhost')
    expect(parsed.pathname).toBe('/next/preview')
    expect(parsed.searchParams.get('path')).toBe(path)
    expect(parsed.searchParams.get('previewSecret')).toBe('preview secret')
  }
  expect(
    generatePreviewPath({ collection: 'works', slug: undefined as unknown as string, req }),
  ).toBeNull()
})

test('works admin preview and live preview use the root work preview path', () => {
  vi.stubEnv('PREVIEW_SECRET', 'secret')
  const preview = Works.admin?.preview
  const livePreview = Works.admin?.livePreview
  expect(typeof preview).toBe('function')
  expect(typeof livePreview).toBe('object')
  if (typeof preview !== 'function' || !livePreview || typeof livePreview.url !== 'function') {
    throw new Error('Works preview callbacks are missing')
  }
  const expected = generatePreviewPath({ collection: 'works', slug: 'obra', req })
  expect(preview({ slug: 'obra' }, { req } as never)).toBe(expected)
  expect(livePreview.url({ data: { slug: 'obra' }, req } as never)).toBe(expected)
  expect(preview({}, { req } as never)).toBeNull()
  expect(livePreview.url({ data: {}, req } as never)).toBeNull()
})
