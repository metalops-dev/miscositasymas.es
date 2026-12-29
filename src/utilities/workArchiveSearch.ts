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

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

type SearchableWork = {
  title?: string | null
  categories?: unknown
  tags?: unknown
}

export function workMatchesSearch(work: SearchableWork, query: string): boolean {
  const needle = normalizeSearchText(query)
  if (!needle) return true
  const titles = [work.title ?? '']
  for (const field of [work.categories, work.tags]) {
    if (!Array.isArray(field)) continue
    for (const item of field) {
      if (item && typeof item === 'object' && 'title' in item && typeof item.title === 'string') {
        titles.push(item.title)
      }
    }
  }
  return titles.some((title) => normalizeSearchText(title).includes(needle))
}
