import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { revalidateCollection } from '../hooks/revalidateCollection'
import { categoryIconOptions } from '@/utilities/categoryIcons'

export const ProductCategories: CollectionConfig = {
  slug: 'product-categories',
  hooks: {
    afterChange: [revalidateCollection('product-categories')],
    afterDelete: [revalidateCollection('product-categories')],
  },
  labels: { singular: 'Categoría de producto', plural: 'Categorías de producto' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
  },
  fields: [
    {
      name: 'title',
      label: 'Título',
      type: 'text',
      required: true,
    },
    {
      name: 'icon',
      label: 'Icono',
      type: 'select',
      required: true,
      defaultValue: 'package',
      options: categoryIconOptions.map((option) => ({ label: option.label, value: option.value })),
      admin: {
        description: 'Se muestra en el filtro y en las recomendaciones sin imagen.',
      },
    },
    slugField({
      position: undefined,
    }),
  ],
}
