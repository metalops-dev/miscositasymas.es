import { describe, expect, it } from 'vitest'
import { postSlugField } from '@/collections/Posts/slugField'

const checkbox = postSlugField.fields[0]
if (!('hooks' in checkbox) || !checkbox.hooks?.beforeChange?.[0]) {
  throw new Error('Post slug generation hook is missing')
}
const generate = checkbox.hooks.beforeChange[0]

describe('post slug generation', () => {
  it('normalizes accented titles on creation', async () => {
    const data = { title: '¡Muñeca de corazón!' }
    await generate({ operation: 'create', data } as never)
    expect(data).toHaveProperty('slug', 'muneca-de-corazon')
  })

  it('keeps an existing slug when the title changes', async () => {
    const data = { title: 'Título nuevo', slug: 'url-original' }
    await generate({
      operation: 'update',
      data,
      originalDoc: { slug: 'url-original' },
      value: true,
    } as never)
    expect(data.slug).toBe('url-original')
  })
})
