import React from 'react'
import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

vi.mock('@/blocks/Code/Component', () => ({ CodeBlock: () => null }))
vi.mock('@/blocks/Banner/Component', () => ({ BannerBlock: () => null }))
vi.mock('@/blocks/CallToAction/Component', () => ({ CallToActionBlock: () => null }))
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'

import RichText from '@/components/RichText'

test('renders a media block between the original paragraphs', () => {
  const paragraph = (text: string) => ({
    type: 'paragraph',
    version: 1,
    direction: null,
    format: '',
    indent: 0,
    children: [{ type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' }],
  })
  const data = {
    root: {
      type: 'root',
      version: 1,
      direction: null,
      format: '',
      indent: 0,
      children: [
        paragraph('Antes de la imagen'),
        {
          type: 'block',
          version: 2,
          fields: {
            blockType: 'mediaBlock',
            media: {
              url: '/cover.jpg',
              alt: 'Ovillos de lana',
              mimeType: 'image/jpeg',
              width: 800,
              height: 600,
              updatedAt: '2026-01-01',
            },
          },
        },
        paragraph('Después de la imagen'),
      ],
    },
  } as unknown as DefaultTypedEditorState
  const { container } = render(React.createElement(RichText, { data, enableGutter: false }))
  const image = screen.getByRole('img', { name: 'Ovillos de lana' })
  expect(container.textContent).toContain('Antes de la imagen')
  expect(container.textContent).toContain('Después de la imagen')
  expect(
    screen.getByText('Antes de la imagen').compareDocumentPosition(image) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()
  expect(
    image.compareDocumentPosition(screen.getByText('Después de la imagen')) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()
})
