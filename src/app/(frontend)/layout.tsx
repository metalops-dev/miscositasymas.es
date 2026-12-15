import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { BackToTop } from '@/components/BackToTop'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode } from 'next/headers'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <html className={cn(GeistSans.variable, GeistMono.variable)} lang="es">
      <head>
        <link href="/favicon.png" rel="icon" type="image/png" sizes="16x16" />
      </head>
      <body>
        <Providers>
          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />

          <a className="skip-link" href="#main-content">
            Saltar al contenido principal
          </a>
          <Header />
          <div id="main-content" tabIndex={-1}>
            {children}
          </div>
          <BackToTop />
          <Footer />
        </Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  title: {
    default: 'Mis Cositas y Más',
    template: '%s | Mis Cositas y Más',
  },
  description: 'Amigurumis, crochet, manualidades y más.',
  openGraph: mergeOpenGraph({ url: '/' }),
  twitter: {
    card: 'summary_large_image',
  },
}
