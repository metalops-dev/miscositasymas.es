import { test, expect } from '@playwright/test'
import { cleanupTestUser, seedTestUser } from '../helpers/seedUser'

test('can create and delete a work through the Payload API', async ({ request }) => {
  const user = await seedTestUser()
  try {
    const login = await request.post('http://localhost:3000/api/users/login/', {
      data: { email: user.email, password: user.password },
    })
    expect(login.ok()).toBe(true)

    const response = await request.post('http://localhost:3000/api/works/?draft=true', {
      data: { title: 'Test work', slug: `test-work-${crypto.randomUUID()}` },
    })
    expect(response.status()).toBe(201)
    const { doc } = await response.json()
    const deleted = await request.delete(`http://localhost:3000/api/works/${doc.id}/`)
    expect(deleted.ok()).toBe(true)
  } finally {
    await cleanupTestUser(user)
  }
})
