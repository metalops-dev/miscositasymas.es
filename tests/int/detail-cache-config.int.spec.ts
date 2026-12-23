import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

test('work and page detail routes render dynamically so published edits are fresh', () => {
  const route = readFileSync('src/app/(frontend)/[slug]/page.tsx', 'utf8')
  expect(route).toMatch(/export const dynamic = ['"]force-dynamic['"]/m)
})
