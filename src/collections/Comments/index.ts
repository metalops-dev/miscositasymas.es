import type { CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'

export const Comments: CollectionConfig = {
  slug: 'comments',
  labels: { singular: 'Comentario', plural: 'Comentarios' },
  access: {
    create: () => false,
    read: authenticated,
    update: () => false,
    delete: () => false,
  },
  admin: { hidden: true, useAsTitle: 'name' },
  fields: [
    { name: 'name', label: 'Nombre', type: 'text', required: true, maxLength: 80 },
    { name: 'message', label: 'Comentario', type: 'textarea', required: true, maxLength: 2000 },
    { name: 'post', label: 'Entrada', type: 'relationship', relationTo: 'posts' },
    { name: 'work', label: 'Obra', type: 'relationship', relationTo: 'works' },
    {
      name: 'status',
      label: 'Moderación',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pendiente', value: 'pending' },
        { label: 'Aprobado', value: 'approved' },
      ],
    },
  ],
}
