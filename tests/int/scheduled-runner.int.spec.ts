import { afterEach, expect, test, vi } from 'vitest'
import { register } from '@/instrumentation'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

test('runs jobs through the authenticated local endpoint every minute', async () => {
  vi.useFakeTimers()
  vi.stubEnv('NEXT_RUNTIME', 'nodejs')
  vi.stubEnv('NEXT_PHASE', '')
  vi.stubEnv('PORT', '4321')
  vi.stubEnv('CRON_SECRET', 'test-secret')
  const fetch = vi.fn().mockResolvedValue({ ok: true })
  vi.stubGlobal('fetch', fetch)
  await register()
  await vi.advanceTimersByTimeAsync(60_000)
  expect(fetch).toHaveBeenCalledOnce()
  expect(fetch).toHaveBeenCalledWith(
    'http://127.0.0.1:4321/api/payload-jobs/run',
    expect.objectContaining({
      headers: { Authorization: 'Bearer test-secret' },
    }),
  )
})

test('does not start the runner during production builds', async () => {
  vi.useFakeTimers()
  vi.stubEnv('NEXT_RUNTIME', 'nodejs')
  vi.stubEnv('NEXT_PHASE', 'phase-production-build')
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  await register()
  await vi.advanceTimersByTimeAsync(60_000)
  expect(fetch).not.toHaveBeenCalled()
})
