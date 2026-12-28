export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NEXT_PHASE === 'phase-production-build')
    return

  const { randomBytes } = await import('node:crypto')
  process.env.CRON_SECRET ||= randomBytes(32).toString('hex')
  const secret = process.env.CRON_SECRET
  let running = false

  setInterval(async () => {
    if (running) return
    running = true
    try {
      const response = await fetch(
        `http://127.0.0.1:${process.env.PORT || 3000}/api/payload-jobs/run`,
        {
          headers: { Authorization: `Bearer ${secret}` },
          signal: AbortSignal.timeout(30_000),
        },
      )
      if (!response.ok) throw new Error(`Job runner returned HTTP ${response.status}`)
    } catch (error) {
      console.error('Scheduled job runner failed:', error)
    } finally {
      running = false
    }
  }, 60_000).unref()
}
