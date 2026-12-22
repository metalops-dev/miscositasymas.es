import { createEmptyHistoryState, registerHistory } from '@lexical/history'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { toast } from '@payloadcms/ui'
import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  $isElementNode,
  $isTextNode,
  $setSelection,
  createEditor,
  UNDO_COMMAND,
} from 'lexical'
import React from 'react'
import { beforeEach, expect, test, vi } from 'vitest'
import { CleanPasteFeatureClient, pastePlainText } from '@/fields/cleanPaste/client'

vi.mock('@payloadcms/ui', () => ({ toast: { error: vi.fn() } }))
vi.mock('@payloadcms/richtext-lexical/client', () => ({
  createClientFeature: (feature: unknown) => () => ({ feature }),
}))

const setup = () => {
  const editor = createEditor({
    onError: (error) => {
      throw error
    },
  })
  registerHistory(editor, createEmptyHistoryState(), 1000)
  editor.update(
    () => {
      const text = $createTextNode('hello world')
      $getRoot().append($createParagraphNode().append(text))
      text.select(6, 11)
    },
    { discrete: true },
  )
  return editor
}
const content = (editor: ReturnType<typeof setup>) =>
  editor.getEditorState().read(() => $getRoot().getTextContent())
const clipboard = (readText?: () => Promise<string>) =>
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: readText ? { readText } : undefined,
  })

beforeEach(() => {
  vi.clearAllMocks()
  clipboard()
})

test('pastes only plain text into the selected range and supports undo', async () => {
  const editor = setup()
  clipboard(async () => 'new\ntext')
  await pastePlainText(editor)
  expect(content(editor)).toBe('hello new\ntext')
  editor.dispatchCommand(UNDO_COMMAND, undefined)
  await waitFor(() => expect(content(editor)).toBe('hello world'))
})

test('does not carry surrounding bold formatting into the pasted text', async () => {
  const editor = setup()
  editor.update(
    () => {
      const node = $getRoot().getFirstDescendant()
      if (node?.getType() === 'text') {
        const text = node as ReturnType<typeof $createTextNode>
        text.toggleFormat('bold')
        text.select(6, 11)
      }
    },
    { discrete: true },
  )
  clipboard(async () => 'plain')
  await pastePlainText(editor)
  const format = editor.getEditorState().read(() => {
    const paragraph = $getRoot().getFirstChild()
    if (!$isElementNode(paragraph)) return undefined
    const node = paragraph.getChildren().find((child) => child.getTextContent().includes('plain'))
    return $isTextNode(node) ? node.getFormat() : undefined
  })
  expect(format).toBe(0)
})

test('keeps the document unchanged and shows guidance when access is denied or unavailable', async () => {
  const editor = setup()
  clipboard(async () => {
    throw new Error('denied')
  })
  await pastePlainText(editor)
  expect(content(editor)).toBe('hello world')
  expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('Permite el acceso'))
  clipboard()
  await pastePlainText(editor)
  expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('navegador'))
})

test('does not delete a selection when the clipboard has no text', async () => {
  const editor = setup()
  clipboard(async () => '')
  await pastePlainText(editor)
  expect(content(editor)).toBe('hello world')
  expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('no contiene texto'))
})

test('does not replace a stale selection after an asynchronous clipboard read', async () => {
  const editor = setup()
  let resolve!: (text: string) => void
  clipboard(
    () =>
      new Promise((done) => {
        resolve = done
      }),
  )
  const pending = pastePlainText(editor)
  editor.update(
    () => {
      $getRoot().getFirstDescendant()?.getParent()?.selectEnd()
    },
    { discrete: true },
  )
  resolve('new')
  await pending
  expect(content(editor)).toBe('hello world')
  expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('selección'))
})

test('does not paste if the selection clears while clipboard access is pending', async () => {
  const editor = setup()
  let resolve!: (text: string) => void
  clipboard(
    () =>
      new Promise((done) => {
        resolve = done
      }),
  )
  const pending = pastePlainText(editor)
  editor.update(() => $setSelection(null), { discrete: true })
  resolve('new')
  await pending
  expect(content(editor)).toBe('hello world')
  expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('selección'))
})

test('cancels a pending paste if focus leaves the toolbar even when the selection was already cleared', async () => {
  const editor = setup()
  let resolve!: (text: string) => void
  clipboard(
    () =>
      new Promise((done) => {
        resolve = done
      }),
  )
  const feature = CleanPasteFeatureClient({ featureKey: 'cleanPaste', order: 0 }).feature
  if (typeof feature === 'function') throw new Error('Expected a static client feature')
  const Component = feature.toolbarFixed!.groups[0].items[0].Component!
  const view = render(
    React.createElement(
      React.Fragment,
      null,
      React.createElement(Component, {
        editor,
        anchorElem: document.body,
        item: { key: 'cleanPaste' },
      }),
      React.createElement('input', { 'aria-label': 'Otro campo' }),
    ),
  )
  editor.update(() => $setSelection(null), { discrete: true })
  const button = screen.getByRole('button', { name: 'Pegar sin formato' })
  button.focus()
  fireEvent.click(button)
  screen.getByRole('textbox', { name: 'Otro campo' }).focus()
  button.focus()
  resolve('new')
  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('selección')),
  )
  expect(content(editor)).toBe('hello world')
  view.unmount()
})

test('does not paste if the document changes while clipboard access is pending', async () => {
  const editor = setup()
  let resolve!: (text: string) => void
  clipboard(
    () =>
      new Promise((done) => {
        resolve = done
      }),
  )
  const pending = pastePlainText(editor)
  editor.update(
    () => {
      $getRoot().append($createParagraphNode().append($createTextNode('other')))
    },
    { discrete: true },
  )
  resolve('new')
  await pending
  expect(content(editor)).toBe('hello world\n\nother')
  expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('contenido'))
})

test('exposes an accessible fixed toolbar control that invokes clipboard read', async () => {
  const editor = setup()
  const readText = vi.fn().mockResolvedValue('new')
  clipboard(readText)
  const feature = CleanPasteFeatureClient({ featureKey: 'cleanPaste', order: 0 }).feature
  if (typeof feature === 'function') throw new Error('Expected a static client feature')
  const Component = feature.toolbarFixed!.groups[0].items[0].Component!
  render(
    React.createElement(Component, {
      editor,
      anchorElem: document.body,
      item: { key: 'cleanPaste' },
    }),
  )
  editor.update(() => $setSelection(null), { discrete: true })
  fireEvent.click(screen.getByRole('button', { name: 'Pegar sin formato' }))
  await waitFor(() => expect(content(editor)).toBe('hello new'))
  expect(readText).toHaveBeenCalledOnce()
})
