import { test, expect } from '@playwright/test'

test('can load the homepage', async ({ page }) => {
  const response = await page.goto('http://localhost:3000')
  expect(response?.headers()['content-security-policy']).toContain("frame-ancestors 'self'")
  expect(response?.headers()['x-frame-options']).toBe('SAMEORIGIN')
  expect(response?.headers()['cross-origin-opener-policy']).toBe('same-origin')
  await expect(page).toHaveTitle(/Mis Cositas y Más/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Una madeja de pequeñas historias.',
  )
})

test('redirects the old archive URL to the portfolio and preserves filters', async ({ page }) => {
  await page.goto('http://localhost:3000/obras?categoria=tejido')
  await expect(page).toHaveURL(/\/portfolio\/?\?categoria=tejido$/)
  await expect(page.getByRole('link', { name: 'Portfolio', exact: true })).toHaveAttribute(
    'href',
    '/portfolio/',
  )
})
