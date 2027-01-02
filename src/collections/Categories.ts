import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { revalidateCollection } from '../hooks/revalidateCollection'
import { slugField } from 'payload'

export const Categories: CollectionConfig = {
  slug: 'categories',
  hooks: {
    afterChange: [revalidateCollection('categories')],
    afterDelete: [revalidateCollection('categories')],
  },
  labels: { singular: 'Categoría', plural: 'Categorías' },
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
    {
      name: 'showInPortfolioFilter',
      label: 'Mostrar en el filtro del portfolio',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Solo afecta a la lista de filtros; las obras y los enlaces existentes siguen disponibles.',
      },
    },
  ],
}
