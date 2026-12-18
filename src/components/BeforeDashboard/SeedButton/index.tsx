'use client'

import React, { Fragment, useCallback, useState } from 'react'
import { toast } from '@payloadcms/ui'

import './index.scss'

const SuccessMessage: React.FC = () => (
  <div>
    ¡Datos de ejemplo creados! Ahora puedes{' '}
    <a target="_blank" href="/">
      visitar tu sitio web
    </a>
  </div>
)

export const SeedButton: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [seeded, setSeeded] = useState(false)
  const [error, setError] = useState<null | string>(null)

  const handleClick = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault()

      if (seeded) {
        toast.info('Los datos de ejemplo ya se han creado.')
        return
      }
      if (loading) {
        toast.info('Ya se están creando los datos de ejemplo.')
        return
      }
      if (error) {
        toast.error(`Se ha producido un error; actualiza la página e inténtalo de nuevo.`)
        return
      }

      setLoading(true)

      try {
        toast.promise(
          new Promise((resolve, reject) => {
            try {
              fetch('/next/seed', { method: 'POST', credentials: 'include' })
                .then((res) => {
                  if (res.ok) {
                    resolve(true)
                    setSeeded(true)
                  } else {
                    reject('No se pudieron crear los datos de ejemplo.')
                  }
                })
                .catch((error) => {
                  reject(error)
                })
            } catch (error) {
              reject(error)
            }
          }),
          {
            loading: 'Creando datos de ejemplo…',
            success: <SuccessMessage />,
            error: 'No se pudieron crear los datos de ejemplo.',
          },
        )
      } catch (err) {
        const error = err instanceof Error ? err.message : String(err)
        setError(error)
      }
    },
    [loading, seeded, error],
  )

  let message = ''
  if (loading) message = ' (creando datos…)'
  if (seeded) message = ' (¡listo!)'
  if (error) message = ` (error: ${error})`

  return (
    <Fragment>
      <button className="seedButton" onClick={handleClick}>
        Crear datos de ejemplo
      </button>
      {message}
    </Fragment>
  )
}
