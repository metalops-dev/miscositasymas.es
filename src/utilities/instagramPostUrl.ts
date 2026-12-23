export function instagramPostUrl(value: string | null | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    if (
      url.protocol === 'https:' &&
      ['instagram.com', 'www.instagram.com'].includes(url.hostname) &&
      !url.username &&
      !url.password &&
      !url.port &&
      /^\/(p|reel)\/[^/]+\/?$/.test(url.pathname)
    ) {
      return url.href
    }
  } catch {
    // Invalid URLs are rejected below.
  }
  return null
}
