import { expect, test, vi } from 'vitest'

const capture = vi.hoisted(() => ({
  features: undefined as undefined | ((args: { rootFeatures: unknown[] }) => unknown[]),
}))

vi.mock('@payloadcms/richtext-lexical', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@payloadcms/richtext-lexical')>()),
  lexicalEditor: ({ features }: { features: typeof capture.features }) => {
    capture.features = features
    return () => undefined
  },
}))

import { contentEditor } from '@/fields/contentEditor'

test('adds native alignment while preserving inherited editor features', () => {
  contentEditor()
  const inherited = { key: 'inherited' }
  const features = capture.features!({ rootFeatures: [inherited] }) as Array<{ key: string }>
  expect(features[0]).toBe(inherited)
  expect(features.filter((feature) => feature.key === 'align')).toHaveLength(1)
  expect(features.filter((feature) => feature.key === 'cleanPaste')).toHaveLength(1)
})

test('preserves an inherited alignment feature without adding another', () => {
  contentEditor()
  const inherited = { key: 'align' }
  const features = capture.features!({ rootFeatures: [inherited] }) as Array<{ key: string }>
  expect(features.filter((feature) => feature.key === 'align')).toEqual([inherited])
})
