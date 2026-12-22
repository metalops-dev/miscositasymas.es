import React from 'react'
import { render } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'

vi.mock('@/blocks/Code/Component', () => ({ CodeBlock: () => null }))
vi.mock('@/blocks/Banner/Component', () => ({ BannerBlock: () => null }))
vi.mock('@/blocks/CallToAction/Component', () => ({ CallToActionBlock: () => null }))
vi.mock('@/blocks/MediaBlock/Component', () => ({ MediaBlock: () => null }))

import RichText from '@/components/RichText'

const text = {
  type: 'text',
  version: 1,
  text: 'Aligned',
  detail: 0,
  format: 0,
  mode: 'normal',
  style: '',
}

test.each(['center', 'right', 'justify'] as const)(
  'renders %s alignment on paragraphs and headings',
  (format) => {
    const data = {
      root: {
        type: 'root',
        version: 1,
        direction: null,
        format: '',
        indent: 0,
        children: [
          { type: 'paragraph', version: 1, direction: null, format, indent: 0, children: [text] },
          {
            type: 'heading',
            tag: 'h2',
            version: 1,
            direction: null,
            format,
            indent: 0,
            children: [text],
          },
        ],
      },
    } as DefaultTypedEditorState
    const { container } = render(React.createElement(RichText, { data }))
    expect(container.querySelector('p')?.style.textAlign).toBe(format)
    expect(container.querySelector('h2')?.style.textAlign).toBe(format)
  },
)
