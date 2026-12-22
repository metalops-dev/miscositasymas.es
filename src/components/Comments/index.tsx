'use client'

import React, { useEffect, useState } from 'react'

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
    <section aria-labelledby="comments-title" className="my-10">
      <h2 id="comments-title">Comentarios</h2>
      {error && (
        <p role="status">
          No se han podido cargar los comentarios.{' '}
          <button type="button" onClick={() => setRetry((value) => value + 1)}>
            Reintentar
          </button>
        </p>
      )}
      {comments.map((comment) => (
        <article key={comment.id} className="my-4">
          <strong>{comment.name}</strong>
          <p className="whitespace-pre-wrap">{comment.message}</p>
        </article>
      ))}
      {hasNextPage && !error && (
        <button type="button" disabled={loading} onClick={() => setPage(page + 1)}>
          Más comentarios
        </button>
      )}
      <form onSubmit={submit} className="grid gap-3 mt-6">
        <p>Tu comentario aparecerá cuando sea aprobado.</p>
        <label htmlFor="comment-name">Nombre</label>
        <input
          id="comment-name"
          name="name"
          required
          maxLength={80}
          className="border rounded p-2"
        />
        <label htmlFor="comment-message">Comentario</label>
        <textarea
          id="comment-message"
          name="message"
          required
          maxLength={2000}
          className="border rounded p-2"
        />
        <button type="submit" disabled={sending} className="border rounded p-2">
          {sending ? 'Enviando…' : 'Enviar comentario'}
        </button>
        {submitError && (
          <p role="alert">No se ha podido enviar el comentario. Inténtalo de nuevo.</p>
        )}
        {sent && <p role="status">Gracias. Tu comentario está pendiente de aprobación.</p>}
      </form>
    </section>
  )
}
