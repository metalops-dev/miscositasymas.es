import type React from 'react'

type PostItNoteProps = {
  children: React.ReactNode
  className?: string
}

export function PostItNote({ children, className }: PostItNoteProps) {
  return (
    <aside className={`post-it-note${className ? ` ${className}` : ''}`}>
      <span className="post-it-note__paper" aria-hidden="true" />
      {children}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="post-it-note__doodle"
        src="/images/thread-heart.svg"
        alt=""
        aria-hidden="true"
        width={300}
        height={100}
        loading="lazy"
        decoding="async"
      />
    </aside>
  )
}
