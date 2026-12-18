import { Banner } from '@payloadcms/ui/elements/Banner'
import React from 'react'
import './index.scss'

const BeforeDashboard: React.FC = () => (
  <div className="before-dashboard">
    <Banner className="before-dashboard__banner" type="success">
      <h4>¡Bienvenida al panel de administración!</h4>
    </Banner>
    <a href="/" target="_blank" rel="noopener noreferrer">
      Visitar el sitio web
    </a>
  </div>
)

export default BeforeDashboard
