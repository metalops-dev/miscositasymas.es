'use client'

import React, { useEffect, useState } from 'react'
import { FlowerSprig } from '@/components/FlowerSprig'

type Comment = { id: number; name: string; message: string; createdAt: string }

export function Comments({ collection, slug }: { collection: 'posts' | 'works'; slug: string }) {
  const [comments, setComments] = useState<Comment[]>([])
  const [error, setError] = useState(false)
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitError, setSubmitError] = useState(false)
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(false)
    fetch(`/api/public-comments?${new URLSearchParams({ collection, slug, page: String(page) })}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then((result: { docs: Comment[]; hasNextPage: boolean }) => {
        setComments((previous) => (page === 1 ? result.docs : [...previous, ...result.docs]))
        setHasNextPage(result.hasNextPage)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [collection, slug, page, retry])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    setSending(true)
    setSubmitError(false)
    try {
      const response = await fetch('/api/public-comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          collection,
          slug,
          name: values.get('name'),
          message: values.get('message'),
        }),
      })
      if (!response.ok) throw new Error()
      form.reset()
      setSent(true)
    } catch {
      setSent(false)
      setSubmitError(true)
    } finally {
      setSending(false)
    }
  }

  return (
    <section aria-labelledby="comments-title" className="comments">
      <h2 id="comments-title">Comentarios</h2>
      {error && (
        <p className="comments__status" role="status">
          No se han podido cargar los comentarios.{' '}
          <button
            className="comments__text-button"
            type="button"
            onClick={() => setRetry((value) => value + 1)}
          >
            Reintentar
          </button>
        </p>
      )}
      {loading && page === 1 && <p className="comments__status">Cargando comentarios…</p>}
      {!loading && !error && comments.length === 0 && (
        <p className="comments__status">Todavía no hay comentarios. ¡Anímate a dejar el primero!</p>
      )}
      {comments.map((comment) => (
        <article key={comment.id} className="comments__entry">
          <strong>{comment.name}</strong>
          <p>{comment.message}</p>
        </article>
      ))}
      {hasNextPage && !error && (
        <button
          className="comments__text-button"
          type="button"
          disabled={loading}
          onClick={() => setPage(page + 1)}
        >
          Más comentarios
        </button>
      )}
      <form onSubmit={submit} className="comments__form">
        <FlowerSprig className="comments__flowers" />
        <h3>Deja tu comentario</h3>
        <p className="comments__note">Tu comentario aparecerá cuando sea aprobado.</p>
        <label htmlFor="comment-name">Nombre</label>
        <input id="comment-name" name="name" required maxLength={80} className="comments__input" />
        <label htmlFor="comment-message">Comentario</label>
        <textarea
          id="comment-message"
          name="message"
          required
          maxLength={2000}
          className="comments__input comments__input--message"
          rows={5}
        />
        <button type="submit" disabled={sending} className="button-link comments__submit">
          {sending ? 'Enviando…' : 'Enviar comentario'}
        </button>
        {submitError && (
          <p className="comments__feedback" role="alert">
            No se ha podido enviar el comentario. Inténtalo de nuevo.
          </p>
        )}
        {sent && (
          <p className="comments__feedback" role="status">
            Gracias. Tu comentario está pendiente de aprobación.
          </p>
        )}
      </form>
    </section>
  )
}
