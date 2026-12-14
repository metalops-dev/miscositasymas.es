import Link from 'next/link'
import React from 'react'

import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <main className="container py-28">
      <div className="prose max-w-none">
        <h1 style={{ marginBottom: 0 }}>404</h1>
        <p className="mb-4">No se ha encontrado esta página.</p>
      </div>
      <Button asChild variant="default">
        <Link href="/">Ir al inicio</Link>
      </Button>
    </main>
  )
}
