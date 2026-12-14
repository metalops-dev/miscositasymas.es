import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

const state = vi.hoisted(() => ({ enabled: false }))
const auth = vi.fn(async () => ({ user: { id: 1 } }))
const find = vi.fn(async ({ draft }: { draft: boolean }) => ({
  docs: draft ? [{ title: 'Creación en borrador', content: {} }] : [],
}))
const enable = vi.fn(() => {
  state.enabled = true
})
const disable = vi.fn(() => {
  state.enabled = false
})
vi.mock('payload', () => ({ getPayload: async () => ({ auth, find, logger: { error: vi.fn() } }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/headers', () => ({
  draftMode: async () => ({ isEnabled: state.enabled, enable, disable }),
}))
vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`)
  },
}))
vi.mock('next/font/google', () => ({ Nunito: () => ({ className: 'nunito' }) }))
vi.mock('@/components/LivePreviewListener', () => ({
  LivePreviewListener: () => React.createElement('span', null, 'Vista previa activa'),
}))
vi.mock('@/components/RSSBanner', () => ({ RSSBanner: () => null }))
vi.mock('@/components/RichText', () => ({ default: () => null }))

import { GET } from '@/app/(frontend)/next/preview/route'
import { WorkPage } from '@/components/WorkPage'
import type { NextRequest } from 'next/server'

const request = (secret: string) =>
  ({
    url: `http://localhost:3000/next/preview?${new URLSearchParams({ path: '/creacion-borrador', previewSecret: secret })}`,
    headers: new Headers(),
  }) as NextRequest

afterEach(() => {
  cleanup()
  state.enabled = false
  vi.unstubAllEnvs()
  vi.clearAllMocks()
})

test('authenticated preview enables draft mode and renders a draft work fixture', async () => {
  vi.stubEnv('PREVIEW_SECRET', 'fixture-secret')
  expect(await WorkPage({ slug: 'creacion-borrador' })).toBeNull()
  await expect(GET(request('fixture-secret'))).rejects.toThrow('redirect:/creacion-borrador')
  expect(auth).toHaveBeenCalledOnce()
  expect(enable).toHaveBeenCalledOnce()
  render(await WorkPage({ slug: 'creacion-borrador' }))
  expect(screen.getByRole('heading', { name: 'Creación en borrador' })).toBeTruthy()
  expect(screen.getByText('Vista previa activa')).toBeTruthy()
  expect(find).toHaveBeenLastCalledWith(
    expect.objectContaining({
      collection: 'works',
      draft: true,
      overrideAccess: true,
      where: { slug: { equals: 'creacion-borrador' } },
    }),
  )
})

test('rejects a wrong secret without enabling draft mode', async () => {
  vi.stubEnv('PREVIEW_SECRET', 'fixture-secret')
  expect((await GET(request('wrong'))).status).toBe(403)
  expect(auth).not.toHaveBeenCalled()
  expect(enable).not.toHaveBeenCalled()
})
