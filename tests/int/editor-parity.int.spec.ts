import { describe, expect, it } from 'vitest'
import { Posts } from '@/collections/Posts'
import { Works } from '@/collections/Works'

function allFields(fields: readonly any[]): any[] {
  return fields.flatMap((field) => [
    field,
    ...(field.fields ? allFields(field.fields) : []),
    ...(field.tabs?.flatMap((tab: any) => [tab, ...allFields(tab.fields)]) ?? []),
  ])
}

describe('editor parity', () => {
  it('offers rich text, SEO and generated slugs in both collections', () => {
    for (const collection of [Posts, Works]) {
      const fields = allFields(collection.fields)
      expect(fields.find((field) => field.name === 'content')?.editor).toBeTypeOf('function')
      expect(fields.find((field) => field.name === 'meta')).toBeDefined()
      expect(fields.find((field) => field.name === 'generateSlug')).toBeDefined()
      expect(fields.find((field) => field.name === 'slug')).toBeDefined()
    }
  })
})
