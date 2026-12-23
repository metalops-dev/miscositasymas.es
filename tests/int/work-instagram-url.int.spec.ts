import { expect, test } from 'vitest'
import { Works } from '@/collections/Works'
import { instagramPostUrl } from '@/utilities/instagramPostUrl'

test('offers an optional Instagram post or reel URL', () => {
  const field = Works.fields.find((item) => 'name' in item && item.name === 'instagramUrl')
  expect(field).toMatchObject({ type: 'text' })
  if (!field || field.type !== 'text' || typeof field.validate !== 'function') {
    throw new Error('Missing Instagram URL validator')
  }
  const validate = field.validate as (value: string | undefined) => true | string
  for (const value of [
    undefined,
    '',
    'https://www.instagram.com/p/abc/',
    'https://instagram.com/reel/abc/?igsh=123',
  ]) {
    expect(validate(value)).toBe(true)
  }
  for (const value of [
    'https://instagram.com/profile/',
    'https://instagram.com.evil.com/p/abc/',
    'http://instagram.com/p/abc/',
    'javascript:alert(1)',
    'https://instagram.com/p/',
  ]) {
    expect(validate(value)).toEqual(expect.any(String))
    expect(instagramPostUrl(value)).toBeNull()
  }
})
