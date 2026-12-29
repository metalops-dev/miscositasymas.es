import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { recommendationCategories } from '@/utilities/recommendations'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Producto recomendado', plural: 'Productos recomendados' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'asin', 'category'],
  },
  fields: [
    {
      name: 'title',
      label: 'Título',
      type: 'text',
      required: true,
    },
    {
      name: 'asin',
      label: 'ASIN de Amazon',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'Código ASIN del producto, por ejemplo B0BXQVCZS2.',
      },
    },
    {
      name: 'category',
      label: 'Categoría',
      type: 'select',
      required: true,
      defaultValue: recommendationCategories[0],
      options: recommendationCategories.map((category) => ({ label: category, value: category })),
    },
    {
      name: 'description',
      label: 'Descripción',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Texto breve que explica por qué recomiendas este producto.',
      },
    },
    {
      name: 'image',
      label: 'Imagen',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
