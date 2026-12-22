'use client'

import { useAuth, useConfig, useDocumentInfo, useForm } from '@payloadcms/ui'
import { useCallback, useEffect, useRef, useState } from 'react'

type Note = {
  id: number
  body: string
  createdAt: string
  revision: number
  author: number | { id: number; name?: string | null; email?: string }
}

export function EditorialNotes() {
  const { id, collectionSlug } = useDocumentInfo()
  const { user } = useAuth()
  const { formRef, getData, setDisabled, setModified } = useForm()
  const {
    config: {
      routes: { api, admin },
    },
  } = useConfig()
  const [notes, setNotes] = useState<Note[]>([])
  const [body, setBody] = useState('')
  const [editing, setEditing] = useState<Note | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [savedAwaitingReload, setSavedAwaitingReload] = useState(false)
  const [draftPending, setDraftPending] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const saving = useRef(false)
  const draftRequest = useRef<string | null>(null)
  const endpoint = `${api}/editorial-notes`

  const load = useCallback(async () => {
    if (!id || (collectionSlug !== 'posts' && collectionSlug !== 'works')) return
    const field = collectionSlug === 'posts' ? 'post' : 'work'
    const all: Note[] = []
    let page = 1
    let hasNextPage = true
    while (hasNextPage) {
      const query = new URLSearchParams({
        [`where[${field}][equals]`]: String(id),
        sort: 'createdAt,id',
        limit: '100',
        page: String(page),
        depth: '1',
      })
      const response = await fetch(`${endpoint}?${query}`, {
        credentials: 'same-origin',
      })
      if (!response.ok) throw new Error('No se pudieron cargar las notas.')
      const result = await response.json()
      all.push(...result.docs)
      hasNextPage = result.hasNextPage
      page++
    }
    setNotes(all)
  }, [id, collectionSlug, endpoint])

  useEffect(() => {
    load().catch(() => setError('No se pudieron cargar las notas.'))
  }, [load])

  useEffect(() => {
    if (!draftPending) return
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warnBeforeLeaving)
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving)
  }, [draftPending])

  useEffect(() => {
    if (!draftPending) return
    const form = formRef.current
    const section = sectionRef.current
    if (!form || !section) return
    const locked: HTMLElement[] = []
    let current: HTMLElement | null = section
    while (current && current !== form) {
      const parent: HTMLElement | null = current.parentElement
      if (!parent) break
      for (const sibling of parent.children) {
        if (sibling !== current && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true
          locked.push(sibling)
        }
      }
      current = parent
    }
    return () => {
      for (const element of locked) element.inert = false
    }
  }, [draftPending, formRef])

  async function save() {
    if (!body.trim() || !collectionSlug || saving.current || savedAwaitingReload) return
    saving.current = true
    setBusy(true)
    setError('')
    try {
      if (!id) {
        if (!draftRequest.current) {
          draftRequest.current = JSON.stringify({
            key: crypto.randomUUID(),
            collection: collectionSlug,
            body,
            data: getData(),
          })
        }
        setDraftPending(true)
        setDisabled(true)
        const response = await fetch(`${api}/editorial-note-draft`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: draftRequest.current,
        })
        if ([400, 401, 403, 422].includes(response.status)) {
          draftRequest.current = null
          setDraftPending(false)
          setDisabled(false)
          setError('No se pudo guardar el borrador. Revisa los campos y vuelve a intentarlo.')
          return
        }
        if (!response.ok)
          throw new Error('No se pudo confirmar el guardado. Reintenta sin cerrar esta página.')
        const result = await response.json()
        if (!result.id)
          throw new Error('No se pudo confirmar el guardado. Reintenta sin cerrar esta página.')
        setModified(false)
        window.location.assign(`${admin}/collections/${collectionSlug}/${result.id}`)
        return
      }
      const field = collectionSlug === 'posts' ? 'post' : 'work'
      const response = await fetch(editing ? `${endpoint}/${editing.id}` : endpoint, {
        method: editing ? 'PATCH' : 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...(editing ? { 'X-Editorial-Note-Revision': String(editing.revision) } : {}),
        },
        body: JSON.stringify(editing ? { body } : { body, [field]: id }),
      })
      if (response.status === 409)
        throw new Error('La nota ha cambiado. Copia tu texto y recarga antes de editarla de nuevo.')
      if (!response.ok) throw new Error('No se pudo guardar la nota.')
      setSavedAwaitingReload(true)
      try {
        await load()
      } catch {
        throw new Error(
          'La nota se guardó, pero no se pudo recargar la conversación. Vuelve a cargarla antes de continuar.',
        )
      }
      setBody('')
      setEditing(null)
      setSavedAwaitingReload(false)
    } catch (err) {
      setError(
        !id
          ? 'No se pudo confirmar el guardado. Reintenta sin cerrar esta página.'
          : err instanceof Error
            ? err.message
            : 'No se pudo guardar o recargar la nota.',
      )
    } finally {
      saving.current = false
      setBusy(false)
    }
  }

  async function retryLoad() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await load()
      setBody('')
      setEditing(null)
      setSavedAwaitingReload(false)
    } catch {
      setError(
        'La nota se guardó, pero no se pudo recargar la conversación. Vuelve a cargarla antes de continuar.',
      )
    } finally {
      setBusy(false)
    }
  }

  async function remove(note: Note) {
    if (busy || savedAwaitingReload || !window.confirm('¿Eliminar esta nota?')) return
    setBusy(true)
    setError('')
    try {
      const response = await fetch(`${endpoint}/${note.id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: { 'X-Editorial-Note-Revision': String(note.revision) },
      })
      if (response.status === 409)
        throw new Error('La nota ha cambiado. Recarga antes de eliminarla.')
      if (!response.ok) throw new Error('No se pudo eliminar la nota.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar o recargar la nota.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section ref={sectionRef} aria-label="Notas editoriales">
      <h3>Notas editoriales</h3>
      <>
        <p>
          Solo visibles para el equipo editorial.
          {!id && ' Al añadir la primera nota se guardará un borrador.'}
        </p>
        {notes.map((note) => {
          const author =
            typeof note.author === 'object' && note.author !== null ? note.author : null
          const own = (author?.id ?? note.author) === user?.id
          return (
            <article key={note.id}>
              <p>
                <strong>{author?.name || author?.email || 'Usuario'}</strong> ·{' '}
                <time dateTime={note.createdAt}>{new Date(note.createdAt).toLocaleString()}</time>
              </p>
              <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{note.body}</p>
              {own && (
                <p>
                  <button
                    type="button"
                    disabled={busy || savedAwaitingReload}
                    onClick={() => {
                      if (!body || window.confirm('¿Descartar el texto sin guardar?')) {
                        setEditing(note)
                        setBody(note.body)
                      }
                    }}
                  >
                    Editar
                  </button>{' '}
                  <button
                    type="button"
                    disabled={busy || savedAwaitingReload}
                    onClick={() => void remove(note)}
                  >
                    Eliminar
                  </button>
                </p>
              )}
            </article>
          )
        })}
        <label htmlFor="editorial-note-body">{editing ? 'Editar nota' : 'Nueva nota'}</label>
        <textarea
          id="editorial-note-body"
          value={body}
          maxLength={10000}
          disabled={busy}
          readOnly={savedAwaitingReload || draftPending}
          onChange={(event) => setBody(event.target.value)}
        />
        <button
          type="button"
          disabled={busy || savedAwaitingReload || !body.trim()}
          onClick={() => void save()}
        >
          {editing ? 'Guardar cambios' : draftPending ? 'Reintentar guardado' : 'Añadir nota'}
        </button>
        {savedAwaitingReload && (
          <button type="button" disabled={busy} onClick={() => void retryLoad()}>
            Recargar conversación
          </button>
        )}
        {editing && (
          <button
            type="button"
            disabled={busy || savedAwaitingReload}
            onClick={() => {
              if (!body || window.confirm('¿Descartar el texto sin guardar?')) {
                setEditing(null)
                setBody('')
              }
            }}
          >
            Cancelar
          </button>
        )}
      </>
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
