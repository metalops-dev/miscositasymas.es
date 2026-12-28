import type { Where } from 'payload'

export function normalizeWorkSearch(value: string | string[] | undefined): string {
  const query = Array.isArray(value) ? value[0] : value
  return Array.from((query ?? '').trim())
    .slice(0, 100)
    .join('')
}

export function workArchiveWhere(categoryID?: number, query = ''): Where {
  return {
    and: [
      { _status: { equals: 'published' } },
      ...(categoryID ? [{ categories: { equals: categoryID } }] : []),
      ...(query ? [{ title: { like: query } }] : []),
    ],
  }
}
