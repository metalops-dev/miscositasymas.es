import { revalidatePath, revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

type RevalidateOptions = { paths?: string[] }

/** Invalidates cached data (and optional ISR pages) when a collection changes. */
export const revalidateCollection = (
  tag: string,
  options: RevalidateOptions = {},
): CollectionAfterChangeHook & CollectionAfterDeleteHook => {
  const hook = ({ doc, req: { context } }: Parameters<CollectionAfterChangeHook>[0]) => {
    if (!context.disableRevalidate) {
      try {
        revalidateTag(tag, 'max')
        for (const path of options.paths ?? []) {
          revalidatePath(path, 'page')
        }
      } catch {
        // No Next request store (CLI, scripts, tests).
      }
    }
    return doc
  }
  return hook as CollectionAfterChangeHook & CollectionAfterDeleteHook
}
