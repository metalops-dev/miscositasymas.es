import { Banner } from '@payloadcms/ui/elements/Banner'
import React from 'react'

import { SeedButton } from './SeedButton'
import './index.scss'

const baseClass = 'before-dashboard'

const BeforeDashboard: React.FC = () => {
  return (
    <div className={baseClass}>
      <Banner className={`${baseClass}__banner`} type="success">
        <h4>¡Bienvenida al panel de administración!</h4>
      </Banner>
      Opciones para empezar:
      <ul className={`${baseClass}__instructions`}>
        <li>
          <SeedButton />
          {' con algunas páginas, entradas y proyectos de ejemplo; después, '}
          <a href="/" target="_blank">
            visita tu sitio web
          </a>
          {' para ver el resultado.'}
        </li>
        <li>
          {'Modifica tus '}
          <a
            href="https://payloadcms.com/docs/configuration/collections"
            rel="noopener noreferrer"
            target="_blank"
          >
            collections
          </a>
          {' y añade más '}
          <a
            href="https://payloadcms.com/docs/fields/overview"
            rel="noopener noreferrer"
            target="_blank"
          >
            fields
          </a>
          {' según necesites. Si eres nueva en Payload, consulta también la '}
          <a
            href="https://payloadcms.com/docs/getting-started/what-is-payload"
            rel="noopener noreferrer"
            target="_blank"
          >
            guía de inicio
          </a>
          {'.'}
        </li>
        <li>Sube los cambios al repositorio para volver a desplegar el proyecto.</li>
      </ul>
      {'Este bloque es un '}
      <a
        href="https://payloadcms.com/docs/custom-components/overview"
        rel="noopener noreferrer"
        target="_blank"
      >
        componente personalizado
      </a>
      , puedes eliminarlo modificando <strong>payload.config</strong>.
    </div>
  )
}

export default BeforeDashboard
