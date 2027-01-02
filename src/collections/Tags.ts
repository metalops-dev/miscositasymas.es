import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { revalidateCollection } from '../hooks/revalidateCollection'

export const Tags: CollectionConfig = {
  slug: 'tags',
  hooks: {
    afterChange: [revalidateCollection('tags')],
    afterDelete: [revalidateCollection('tags')],
  },
  labels: { singular: 'Etiqueta', plural: 'Etiquetas' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      label: 'Título',
      type: 'text',
      required: true,
    },
    slugField({
      position: undefined,
    }),
  ],
}
