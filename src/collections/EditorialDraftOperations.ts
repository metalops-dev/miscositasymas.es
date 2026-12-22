import type { CollectionConfig } from 'payload'

// Kept independently of notes so deleting a note cannot make a retry create a second draft.
export const EditorialDraftOperations: CollectionConfig = {
  slug: 'editorial-draft-operations',
  admin: { hidden: true },
  access: { create: () => false, read: () => false, update: () => false, delete: () => false },
  fields: [
    { name: 'key', type: 'text', required: true, unique: true },
    { name: 'signature', type: 'text', required: true },
    { name: 'author', type: 'relationship', relationTo: 'users' },
    { name: 'post', type: 'relationship', relationTo: 'posts' },
    { name: 'work', type: 'relationship', relationTo: 'works' },
  ],
}
