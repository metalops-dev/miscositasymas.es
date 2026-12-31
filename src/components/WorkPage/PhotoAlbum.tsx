'use client'

import { useRef, useState } from 'react'
import { ZoomIn } from 'lucide-react'
import type { Media as MediaType } from '@/payload-types'
import { Media } from '@/components/Media'
import { WashiTape, type TapeVariant } from '@/components/scrapbook'

const TAPES: TapeVariant[] = ['gingham', 'polka', 'grid']

export function PhotoAlbum({ images }: { images: MediaType[] }) {
  const [expanded, setExpanded] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const visible = expanded ? images : images.slice(0, 4)

  function move(step: number) {
    setSelected((current) => ((current ?? 0) + step + images.length) % images.length)
  }

  return (
    <section className="work-album" aria-label="Fotos de esta creación">
      <div className="work-gallery">
        {visible.map((image, index) => (
          <div className="work-gallery__item" key={`${image.id}-${index}`}>
            <WashiTape variant={TAPES[index % TAPES.length]} className="work-gallery__tape" />
            <button
              className="work-gallery__button"
              type="button"
              aria-label={`Ampliar foto ${index + 1} de ${images.length}: ${image.alt || 'Foto de la creación'}`}
              onClick={() => {
                setSelected(index)
                dialog.current?.showModal()
              }}
            >
              <Media
                resource={image}
                className="work-gallery__media"
                imgClassName="work-gallery__image"
                size="(min-width: 768px) 13rem, 50vw"
              />
              <span className="work-gallery__zoom" aria-hidden="true">
                <ZoomIn size={16} />
              </span>
            </button>
          </div>
        ))}
      </div>
      {!expanded && images.length > 4 && (
        <button className="work-album__more" type="button" onClick={() => setExpanded(true)}>
          Ver todas las fotos ({images.length})
        </button>
      )}
      <dialog
        ref={dialog}
        className="work-album__dialog"
        aria-label="Vista ampliada de las fotos"
        onClose={() => setSelected(null)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') move(-1)
          if (event.key === 'ArrowRight') move(1)
        }}
      >
        {selected !== null && (
          <div className="work-album__viewer">
            <button type="button" onClick={() => dialog.current?.close()} autoFocus>
              Cerrar
            </button>
            <Media
              resource={images[selected]}
              className="work-album__image-frame"
              imgClassName="work-album__large-image"
              size="96vw"
            />
            <div className="work-album__controls">
              <button type="button" onClick={() => move(-1)} disabled={images.length < 2}>
                Anterior
              </button>
              <span aria-live="polite">
                {selected + 1} / {images.length}
              </span>
              <button type="button" onClick={() => move(1)} disabled={images.length < 2}>
                Siguiente
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
