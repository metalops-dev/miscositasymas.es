import type React from 'react'

const HEART_PATH =
  'M50 84C20 62 10 46 10 32C10 18 22 10 34 10C42 10 47 14 50 21C53 14 58 10 66 10C78 10 90 18 90 32C90 46 80 62 50 84Z'

export function StitchedHearts({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 110 76" fill="none" aria-hidden="true">
      <path
        d="M2 68C16 64 28 58 39 48"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="3 5"
      />
      <path
        d={HEART_PATH}
        transform="translate(44 14) rotate(-8 50 50) scale(0.42)"
        fill="var(--paper)"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d={HEART_PATH}
        transform="translate(82 42) rotate(8 50 50) scale(0.2)"
        fill="var(--berry)"
      />
    </svg>
  )
}

type PostItNoteProps = {
  children: React.ReactNode
  className?: string
}

export function PostItNote({ children, className }: PostItNoteProps) {
  return (
    <aside className={`post-it-note${className ? ` ${className}` : ''}`}>
      {children}
      <StitchedHearts className="post-it-note__doodle" />
    </aside>
  )
}
