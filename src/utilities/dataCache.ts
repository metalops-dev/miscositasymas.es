import { unstable_cache } from 'next/cache'

type CacheOptions = { tags?: string[]; revalidate?: number }

/**
 * unstable_cache needs a Next request/incremental-cache store, which Payload
 * Local API calls from tests and scripts do not have. DISABLE_DATA_CACHE=1
 * bypasses the cache there.
 */
export function cachedQuery<Args extends unknown[], Result>(
  fn: (...args: Args) => Promise<Result>,
  keyParts: string[],
  options: CacheOptions,
): (...args: Args) => Promise<Result> {
  if (process.env.DISABLE_DATA_CACHE === '1') return fn
  return unstable_cache(fn, keyParts, options)
}
