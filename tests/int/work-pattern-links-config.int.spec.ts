import { expect, test } from 'vitest'
import { Works } from '@/collections/Works'

test('offers repeatable pattern links with a required HTTP(S) URL and optional details', () => {
  const links = Works.fields.find((field) => 'name' in field && field.name === 'patternLinks')
  expect(links?.type).toBe('array')
  if (!links || links.type !== 'array') throw new Error('Missing patternLinks array')

  const url = links.fields.find((field) => 'name' in field && field.name === 'url')
  expect(url).toMatchObject({ type: 'text', required: true })
  expect(links.fields).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ name: 'source', type: 'text' }),
      expect.objectContaining({ name: 'description', type: 'text' }),
    ]),
  )
  if (!url || url.type !== 'text' || typeof url.validate !== 'function') {
    throw new Error('Missing URL validator')
  }
  const validate = url.validate as (value: string | undefined) => true | string
  for (const value of ['http://example.com/pattern', 'https://example.com/pattern']) {
    expect(validate(value)).toBe(true)
  }
  for (const value of [
    undefined,
    '',
    'not a URL',
    '/relative',
    'javascript:alert(1)',
    'ftp://example.com',
  ]) {
    expect(validate(value)).toEqual(expect.any(String))
  }
})
