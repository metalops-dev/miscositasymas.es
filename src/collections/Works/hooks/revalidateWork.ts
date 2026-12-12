import { revalidatePath, revalidateTag } from 'next/cache.js'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import type { Work } from '../../../payload-types'

export const revalidateWork: CollectionAfterChangeHook<Work> = ({
  doc,
  previousDoc,
  req: { context },
}) => {
  if (!context.disableRevalidate) {
    revalidatePath('/')
    revalidatePath('/portfolio')
    revalidatePath(`/${doc.slug}`)
    if (previousDoc?.slug && previousDoc.slug !== doc.slug) revalidatePath(`/${previousDoc.slug}`)
    revalidateTag('works', 'max')
  }
  return doc
}

export const revalidateWorkDelete: CollectionAfterDeleteHook<Work> = ({
  doc,
  req: { context },
}) => {
  if (!context.disableRevalidate && doc?.slug) {
    revalidatePath('/')
    revalidatePath('/portfolio')
    revalidatePath(`/${doc.slug}`)
    revalidateTag('works', 'max')
  }
  return doc
}
