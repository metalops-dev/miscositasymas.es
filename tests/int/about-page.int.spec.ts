import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'

import AboutPage from '@/app/(frontend)/sobre-mi/page'

test('about page offers the social profiles inside the card', () => {
  const doc = new DOMParser().parseFromString(renderToStaticMarkup(AboutPage()), 'text/html')
  const links = [
    ...(doc
      .querySelector('.personal-card nav[aria-label="Redes sociales"]')
      ?.querySelectorAll('a') ?? []),
  ]
  expect(links.map((link) => link.getAttribute('aria-label'))).toEqual([
    'Instagram',
    'Pinterest',
    'Facebook',
    'X',
  ])
})
