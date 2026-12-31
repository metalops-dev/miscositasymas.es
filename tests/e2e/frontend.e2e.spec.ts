import { test, expect, type Page } from '@playwright/test'
import { cleanupTestWork, seedTestWork } from '../helpers/seedWork'

test('can load the homepage', async ({ page }) => {
  const response = await page.goto('http://localhost:3000')
  expect(response?.headers()['content-security-policy']).toContain("frame-ancestors 'self'")
  expect(response?.headers()['x-frame-options']).toBe('SAMEORIGIN')
  expect(response?.headers()['cross-origin-opener-policy']).toBe('same-origin')
  await expect(page).toHaveTitle('.•*•. Mis Cositas y Más .•*•.')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Un rinconcito de sueños entre ovillos.',
  )
})

test('keeps navigation and the portfolio usable on narrow screens', async ({ page }) => {
  const work = await seedTestWork()
  try {
    await assertNarrowScreens(page)
  } finally {
    await cleanupTestWork(work)
  }
})

async function assertNarrowScreens(page: Page) {
  for (const width of [320, 375, 481]) {
    await page.setViewportSize({ width, height: 740 })
    await page.goto('http://localhost:3000/portfolio/')

    await expect(page.locator('.site-nav')).toBeHidden()
    const toggle = page.getByRole('button', { name: 'Abrir menú' })
    await toggle.click()
    await expect(page.getByRole('button', { name: 'Cerrar menú' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    const header = page.locator('.site-header')
    const headerBox = await header.boundingBox()
    expect(headerBox).not.toBeNull()
    for (const link of await page.locator('.site-nav a').all()) {
      const box = await link.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.height).toBeGreaterThanOrEqual(44)
      expect(box!.y + box!.height).toBeLessThanOrEqual(headerBox!.y + headerBox!.height)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )

    if (width === 320) {
      const columns = await page
        .locator('.work-grid')
        .evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length)
      expect(columns).toBe(1)
      const button = await page.locator('.random-work-button').boundingBox()
      expect(button!.height).toBeLessThan(80)
    }
  }
}

test('redirects the old archive URL to the portfolio and preserves filters', async ({ page }) => {
  await page.goto('http://localhost:3000/obras?categoria=tejido')
  await expect(page).toHaveURL(/\/portfolio\/?\?categoria=tejido$/)
  await expect(
    page.getByRole('navigation', { name: 'Principal' }).getByRole('link', {
      name: 'Portfolio',
      exact: true,
    }),
  ).toHaveAttribute('href', '/portfolio/')
})

test('places the featured homepage card beside the other creations', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://localhost:3000/')
  const cards = page.locator('.home-album__gallery .polaroid-card')
  if ((await cards.count()) < 3) return
  const [lead, second, third] = await Promise.all([0, 1, 2].map((i) => cards.nth(i).boundingBox()))
  expect(lead!.x).toBeLessThan(second!.x)
  expect(Math.abs(second!.x - third!.x)).toBeLessThan(25)
  expect(second!.y).toBeLessThan(third!.y)
})

test('keeps the homepage layout independent of viewport height', async ({ page }) => {
  const measure = async (height: number) => {
    await page.setViewportSize({ width: 1280, height })
    await page.goto('http://localhost:3000/')
    return page.evaluate(() => {
      const album = document.querySelector('.home-album')!
      const h1 = document.querySelector('#home-title')!
      return {
        width: album.getBoundingClientRect().width,
        fontSize: getComputedStyle(h1).fontSize,
      }
    })
  }

  expect(await measure(720)).toEqual(await measure(1024))
})
