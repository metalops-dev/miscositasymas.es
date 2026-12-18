import type { Block } from 'payload'
import { validateImageLink } from '@/utilities/validateImageLink'

export const ImageGallery: Block = {
  slug: 'imageGallery',
  interfaceName: 'ImageGalleryBlock',
  labels: {
    plural: 'Galerías de imágenes',
    singular: 'Galería de imágenes',
  },
  fields: [
    {
      name: 'images',
      label: 'Imágenes',
      type: 'array',
      minRows: 1,
      fields: [
        {
          name: 'image',
          label: 'Imagen',
          type: 'upload',
          relationTo: 'media',
          required: true,
          filterOptions: {
            mimeType: {
              like: 'image/%',
            },
          },
        },
        {
          name: 'url',
          type: 'text',
          label: 'URL de destino',
          admin: {
            description: 'URL opcional que se abre al pulsar la imagen.',
          },
          validate: validateImageLink,
        },
      ],
    },
  ],
}
