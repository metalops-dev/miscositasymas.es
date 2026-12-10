import { expect, test } from 'vitest'

import { redirects } from '../../redirects'

test('permanently redirects the old archive URL to the portfolio', async () => {
  expect(await redirects!()).toContainEqual({
    source: '/obras',
    destination: '/portfolio',
    permanent: true,
  })
})
