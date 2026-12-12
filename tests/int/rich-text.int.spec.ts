import React from 'react'
import { render } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

vi.mock('@/blocks/Code/Component', () => ({ CodeBlock: () => null }))
vi.mock('@/blocks/Banner/Component', () => ({ BannerBlock: () => null }))
vi.mock('@/blocks/CallToAction/Component', () => ({ CallToActionBlock: () => null }))
vi.mock('@/blocks/MediaBlock/Component', () => ({ MediaBlock: () => null }))

import RichText from '@/components/RichText'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'

const data = {
  root: { type: 'root', version: 1, children: [], direction: null, format: '', indent: 0 },
} as DefaultTypedEditorState

test('can disable dark prose inversion for light paper backgrounds', () => {
  const { container } = render(React.createElement(RichText, { data, invertInDarkMode: false }))
  expect(container.firstElementChild?.className).toContain('prose')
  expect(container.firstElementChild?.className).not.toContain('dark:prose-invert')
})

test('keeps dark prose inversion by default', () => {
  const { container } = render(React.createElement(RichText, { data }))
  expect(container.firstElementChild?.className).toContain('dark:prose-invert')
})
