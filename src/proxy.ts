import { NextRequest, NextResponse } from 'next/server'
import {
  getAdminRedirectUrl,
  isAdminHostRequest,
  normalizeHostname,
  shouldBlockAdminRequest,
} from '@/utilities/adminHost'

// Production admin panel and Payload admin API are served only on ADMIN_HOST
// (the Tailscale-only admin subdomain). Local development keeps /admin.
export function proxy(request: NextRequest) {
  const hostname = normalizeHostname(request.headers.get('host') ?? request.nextUrl.host)
  const pathname = request.nextUrl.pathname

  if (pathname === '/' && isAdminHostRequest({ hostname })) {
    return NextResponse.redirect(new URL('/admin/', request.url), 308)
  }

  const redirectUrl = getAdminRedirectUrl({ hostname, pathname, search: request.nextUrl.search })
  if (redirectUrl) {
    return NextResponse.redirect(redirectUrl, 308)
  }

  if (shouldBlockAdminRequest({ hostname, pathname })) {
    return new NextResponse('Not Found', { status: 404 })
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/', '/admin', '/admin/:path*', '/api/:path*'],
}
