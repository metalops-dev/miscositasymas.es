const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1', '0.0.0.0'])

const PUBLIC_API_PATHS = [
  '/api/comments',
  '/api/form-submissions',
  '/api/health',
  '/api/likes',
  '/api/media/file',
  '/api/patterns-archive',
  '/api/public-comments',
  '/api/users/me',
  '/api/works-archive',
  '/api/works/random',
]

export const normalizeHostname = (host: string | null | undefined): string => {
  const value = host?.trim().toLowerCase()
  if (!value) return ''

  if (value.startsWith('[')) {
    const closingBracket = value.indexOf(']')
    return closingBracket === -1 ? value : value.slice(1, closingBracket)
  }

  return value.split(':')[0] ?? ''
}

export const isAdminPath = (pathname: string): boolean =>
  pathname === '/admin' || pathname.startsWith('/admin/')

export const isAdminHostRequest = ({
  hostname,
  adminHost = process.env.ADMIN_HOST,
}: {
  hostname: string | null | undefined
  adminHost?: string
}): boolean => {
  const host = normalizeHostname(hostname)
  const normalizedAdminHost = normalizeHostname(adminHost)
  return Boolean(host && normalizedAdminHost && host === normalizedAdminHost)
}

export const isPublicApiPath = (pathname: string): boolean =>
  PUBLIC_API_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))

export const getAdminRedirectUrl = ({
  hostname,
  pathname,
  search = '',
  adminHost = process.env.ADMIN_HOST,
  isProduction = process.env.NODE_ENV === 'production',
}: {
  hostname: string | null | undefined
  pathname: string
  search?: string
  adminHost?: string
  isProduction?: boolean
}): string | null => {
  const host = normalizeHostname(hostname)

  if (!isProduction || LOCAL_HOSTNAMES.has(host)) return null
  if (!isAdminPath(pathname)) return null
  if (isAdminHostRequest({ hostname: host, adminHost })) return null

  const normalizedAdminHost = normalizeHostname(adminHost)
  if (!normalizedAdminHost) return null

  const targetPath = pathname === '/admin' ? '/admin/' : pathname
  return `https://${normalizedAdminHost}${targetPath}${search}`
}

export const shouldBlockAdminRequest = ({
  hostname,
  pathname,
  adminHost = process.env.ADMIN_HOST,
  isProduction = process.env.NODE_ENV === 'production',
}: {
  hostname: string | null | undefined
  pathname: string
  adminHost?: string
  isProduction?: boolean
}): boolean => {
  const host = normalizeHostname(hostname)

  // Local development, loopback requests (tests, internal jobs) and non-production runs keep /admin.
  if (!isProduction || LOCAL_HOSTNAMES.has(host)) return false

  if (isAdminHostRequest({ hostname: host, adminHost })) return false

  if (isAdminPath(pathname)) return true

  if (pathname === '/api' || pathname.startsWith('/api/')) {
    return !isPublicApiPath(pathname)
  }

  return false
}
