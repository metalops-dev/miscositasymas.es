'use client'

import { Mail } from 'lucide-react'
import { useEffect, useState } from 'react'

export function ShareButton({ title, image }: { title: string; image?: string | null }) {
  const [pageUrl, setPageUrl] = useState('')

  useEffect(() => {
    setPageUrl(window.location.href)
  }, [])

  const url = encodeURIComponent(pageUrl)
  const text = encodeURIComponent(title)
  const media = image && pageUrl ? `&media=${encodeURIComponent(new URL(image, pageUrl).href)}` : ''

  return (
    <nav className="share-control" aria-label="Compartir">
      <a
        title="Compartir en Facebook"
        aria-label="Compartir en Facebook"
        href={`https://www.facebook.com/sharer/sharer.php?u=${url}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="currentColor">
          <path d="M13.5 22v-9h3l.45-3.5H13.5V7.27c0-1.01.28-1.7 1.73-1.7H17V2.44A24 24 0 0 0 14.42 2c-2.55 0-4.3 1.56-4.3 4.42V9.5H7.25V13h2.87v9h3.38Z" />
        </svg>
      </a>
      <a
        title="Compartir en X"
        aria-label="Compartir en X"
        href={`https://twitter.com/intent/tweet?url=${url}&text=${text}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          <path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.89-7.44L5.56 22H2.43l7.24-8.28L1.8 2h6.4l4.42 6.75L18.9 2Zm-1.1 18h1.73L7.26 3.9H5.4L17.8 20Z" />
        </svg>
      </a>
      <a
        title="Compartir en Pinterest"
        aria-label="Compartir en Pinterest"
        href={`https://pinterest.com/pin/create/button/?url=${url}&description=${text}${media}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="currentColor">
          <path d="M12 0a12 12 0 0 0-4.37 23.18c-.06-.95-.01-2.08.23-3.11l1.54-6.53s-.38-.76-.38-1.88c0-1.76 1.02-3.08 2.29-3.08 1.08 0 1.6.81 1.6 1.78 0 1.08-.69 2.69-1.04 4.18-.3 1.25.63 2.27 1.86 2.27 2.23 0 3.94-2.35 3.94-5.74 0-3-2.16-5.1-5.24-5.1-3.57 0-5.67 2.68-5.67 5.44 0 1.08.41 2.23.93 2.86a.37.37 0 0 1 .09.36l-.35 1.43c-.06.23-.18.28-.42.17-1.56-.73-2.53-3-2.53-4.83 0-3.94 2.86-7.55 8.25-7.55 4.33 0 7.7 3.09 7.7 7.22 0 4.31-2.72 7.78-6.49 7.78-1.26 0-2.45-.66-2.85-1.44l-.77 2.93c-.28 1.07-1.04 2.41-1.55 3.22A12 12 0 1 0 12 0Z" />
        </svg>
      </a>
      <a
        title="Compartir por WhatsApp"
        aria-label="Compartir por WhatsApp"
        href={`https://wa.me/?text=${text}%20${url}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="currentColor">
          <path d="M12.04 2a9.96 9.96 0 0 0-8.5 15.14L2 22l5-1.5A9.98 9.98 0 1 0 12.04 2Zm0 18.3a8.3 8.3 0 0 1-4.23-1.16l-.3-.18-2.97.89.92-2.9-.2-.31a8.3 8.3 0 1 1 6.78 3.66Zm4.56-6.2c-.25-.13-1.47-.72-1.7-.8-.23-.09-.4-.13-.57.12-.16.25-.64.81-.79.98-.14.16-.29.18-.53.06-.25-.13-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.14.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.4-.41-.56-.42h-.48c-.17 0-.44.06-.67.31-.23.25-.87.85-.87 2.07s.89 2.39 1.01 2.55c.12.17 1.75 2.67 4.25 3.75 1.59.68 2.21.74 3 .62.48-.07 1.57-.64 1.8-1.26.22-.62.22-1.15.15-1.26-.06-.11-.22-.17-.47-.3Z" />
        </svg>
      </a>
      <a
        title="Compartir por correo"
        aria-label="Compartir por correo"
        href={`mailto:?subject=${text}&body=${url}`}
      >
        <Mail aria-hidden="true" size={19} />
      </a>
    </nav>
  )
}
