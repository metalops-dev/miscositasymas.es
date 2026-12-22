import type { CollectionConfig } from 'payload'
import { contentEditor } from '@/fields/contentEditor'
import { editorialNotes } from '@/fields/editorialNotes'
import { postSlugField } from './Posts/slugField'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

import { authenticated } from '../access/authenticated'
import { authenticatedOrPublished } from '../access/authenticatedOrPublished'
import { generatePreviewPath } from '../utilities/generatePreviewPath'
import { revalidateWork, revalidateWorkDelete } from './Works/hooks/revalidateWork'

export const Works: CollectionConfig = {
  slug: 'works',
  labels: { singular: 'Obra', plural: 'Obras' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['title', 'publishedAt', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'works',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'works',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    editorialNotes,
    {
      name: 'title',
      label: 'Título',
      type: 'text',
      required: true,
    },
    {
      name: 'heroImage',
      label: 'Imagen de portada',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'gallery',
      label: 'Galería',
      labels: { singular: 'imagen', plural: 'imágenes' },
      type: 'array',
      fields: [
        {
          name: 'image',
          label: 'Imagen',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      name: 'content',
      label: 'Contenido',
      type: 'richText',
      required: true,
      editor: contentEditor(),
    },
    {
      name: 'categories',
      label: 'Categorías',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'tags',
      label: 'Etiquetas',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'relatedWorks',
      label: 'Obras relacionadas',
      type: 'relationship',
      relationTo: 'works',
      hasMany: true,
      filterOptions: ({ id }) => ({ id: { not_in: [id] } }),
      admin: { position: 'sidebar' },
    },
    {
      name: 'relatedWorksMode',
      type: 'select',
      label: 'Obras relacionadas',
      defaultValue: 'manual',
      options: [
        { label: 'Selección manual', value: 'manual' },
        { label: 'Automáticas', value: 'automatic' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      label: 'Fecha de publicación',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
        position: 'sidebar',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({ hasGenerateFn: true }),
            MetaImageField({ relationTo: 'media' }),
            MetaDescriptionField({
              overrides: { label: 'Descripción SEO (recomendado: 110–160 caracteres)' },
            }),
            PreviewField({
              hasGenerateFn: true,
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    postSlugField,
  ],
  versions: {
    drafts: true,
    maxPerDoc: 50,
  },
  hooks: {
    afterChange: [revalidateWork],
    afterDelete: [revalidateWorkDelete],
  },
}
