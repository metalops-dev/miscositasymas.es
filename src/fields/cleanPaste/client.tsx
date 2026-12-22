'use client'

import { createClientFeature } from '@payloadcms/richtext-lexical/client'
import { toast } from '@payloadcms/ui'
import { ClipboardPaste } from 'lucide-react'
import { useEffect, useRef } from 'react'
import {
  $getSelection,
  $isRangeSelection,
  $setSelection,
  HISTORY_PUSH_TAG,
  type EditorState,
  type LexicalEditor,
} from 'lexical'

export async function pastePlainText(
  editor: LexicalEditor,
  previousSelectionState?: EditorState,
  toolbar?: HTMLElement,
) {
  const currentState = editor.getEditorState()
  const currentSelection = currentState.read(() => $getSelection())
  const state =
    !currentSelection &&
    previousSelectionState &&
    JSON.stringify(previousSelectionState.toJSON()) === JSON.stringify(currentState.toJSON())
      ? previousSelectionState
      : currentState
  const selection = state.read(() => {
    const current = $getSelection()
    return $isRangeSelection(current) ? current.clone() : null
  })
  if (!selection) {
    toast.error('Selecciona primero dónde pegar el texto en el editor.')
    return
  }
  if (!navigator.clipboard?.readText) {
    toast.error(
      'El navegador no permite leer el portapapeles. Usa la opción de pegar sin formato del navegador.',
    )
    return
  }

  let cancelled = false
  const unregister = editor.registerUpdateListener(({ editorState }) => {
    editorState.read(() => {
      const next = $getSelection()
      if (currentSelection ? !currentSelection.is(next) : next !== null) cancelled = true
    })
  })
  const inEditorOrToolbar = (target: EventTarget | null) =>
    target instanceof Node &&
    (editor.getRootElement()?.contains(target) || toolbar?.contains(target))
  const onFocusOut = (event: FocusEvent) => {
    if (inEditorOrToolbar(event.target) && !inEditorOrToolbar(event.relatedTarget)) cancelled = true
  }
  const onFocusIn = (event: FocusEvent) => {
    if (!inEditorOrToolbar(event.target)) cancelled = true
  }
  const onWindowBlur = () => {
    cancelled = true
  }
  if (toolbar) {
    document.addEventListener('focusout', onFocusOut)
    document.addEventListener('focusin', onFocusIn)
    window.addEventListener('blur', onWindowBlur)
  }

  let text: string
  try {
    text = await navigator.clipboard.readText()
  } catch {
    toast.error(
      'No se pudo leer el portapapeles. Permite el acceso o usa la opción de pegar sin formato del navegador.',
    )
    return
  } finally {
    unregister()
    document.removeEventListener('focusout', onFocusOut)
    document.removeEventListener('focusin', onFocusIn)
    window.removeEventListener('blur', onWindowBlur)
  }
  if (cancelled) {
    toast.error('El contenido o la selección han cambiado. Vuelve a seleccionar dónde pegar.')
    return
  }
  if (!text) {
    toast.error('El portapapeles no contiene texto.')
    return
  }

  const content = JSON.stringify(state.toJSON())
  editor.update(
    () => {
      const current = $getSelection()
      if (
        !editor.isEditable() ||
        JSON.stringify(editor.getEditorState().toJSON()) !== content ||
        (current !== null && !selection.is(current))
      ) {
        toast.error('El contenido o la selección han cambiado. Vuelve a seleccionar dónde pegar.')
        return
      }
      $setSelection(selection)
      selection.setFormat(0)
      selection.setStyle('')
      selection.insertRawText(text)
    },
    { discrete: true, tag: HISTORY_PUSH_TAG },
  )
}

function CleanPasteButton({
  editor,
  enabled = true,
}: {
  editor: LexicalEditor
  enabled?: boolean
}) {
  const previousSelectionState = useRef<EditorState>(null)
  useEffect(() => {
    const rememberSelection = (state: EditorState) => {
      if (state.read(() => $isRangeSelection($getSelection())))
        previousSelectionState.current = state
    }
    rememberSelection(editor.getEditorState())
    return editor.registerUpdateListener(({ editorState }) => rememberSelection(editorState))
  }, [editor])

  return (
    <button
      type="button"
      className="toolbar-popup__button toolbar-popup__button-cleanPaste"
      aria-label="Pegar sin formato"
      title="Pegar sin formato"
      disabled={!enabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) =>
        void pastePlainText(
          editor,
          previousSelectionState.current ?? undefined,
          event.currentTarget.closest<HTMLElement>('.fixed-toolbar') ?? event.currentTarget,
        )
      }
    >
      <ClipboardPaste aria-hidden="true" size={20} />
    </button>
  )
}

export const CleanPasteFeatureClient = createClientFeature({
  toolbarFixed: {
    groups: [
      {
        key: 'cleanPaste',
        type: 'buttons',
        items: [{ key: 'cleanPaste', Component: CleanPasteButton }],
      },
    ],
  },
})
