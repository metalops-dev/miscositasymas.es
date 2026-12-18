import React from 'react'
import { render, screen } from '@testing-library/react'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'
import { expect, test, vi } from 'vitest'

vi.mock('@/blocks/Code/Component', () => ({ CodeBlock: () => null }))
vi.mock('@/blocks/Banner/Component', () => ({ BannerBlock: () => null }))
vi.mock('@/blocks/CallToAction/Component', () => ({ CallToActionBlock: () => null }))
import RichText from '@/components/RichText'

test('renders rich editorial blocks in post content', () => {
  const data = {
    root: {
      type: 'root',
      version: 1,
      direction: null,
      format: '',
      indent: 0,
      children: [
        {
          type: 'block',
          version: 2,
          fields: { blockType: 'quote', quote: 'Una cita', attribution: 'Autora' },
        },
        {
          type: 'block',
          version: 2,
          fields: { blockType: 'keyTakeaways', items: [{ text: 'Un punto clave' }] },
        },
        {
          type: 'block',
          version: 2,
          fields: { blockType: 'youtube', url: 'https://youtu.be/dQw4w9WgXcQ', title: 'Tutorial' },
        },
      ],
    },
  } as unknown as DefaultTypedEditorState
  render(React.createElement(RichText, { data }))
  expect(screen.getByText('Una cita')).toBeTruthy()
  expect(screen.getByText('Un punto clave')).toBeTruthy()
  expect(screen.getByTitle('Tutorial').getAttribute('src')).toBe(
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
  )
})
