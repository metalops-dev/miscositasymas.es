import { test, expect } from '@playwright/test'

test('can load the homepage', async ({ page }) => {
  await page.goto('http://localhost:3000')
  await expect(page).toHaveTitle(/Mis Cositas y Más/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Una madeja de pequeñas historias.',
  )
})
