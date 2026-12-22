import type { CollectionConfig } from 'payload'

// Likes are only accessed through the dedicated endpoint, never the Payload API.
export const Likes: CollectionConfig = {
  slug: 'item-likes',
  dbName: 'likes',
  indexes: [
    { fields: ['browser', 'post'], unique: true },
    { fields: ['browser', 'work'], unique: true },
  ],
  admin: { hidden: true },
  access: { create: () => false, read: () => false, update: () => false, delete: () => false },
  fields: [
    { name: 'browser', type: 'text', required: true },
    { name: 'post', type: 'relationship', relationTo: 'posts' },
    { name: 'work', type: 'relationship', relationTo: 'works' },
  ],
}
