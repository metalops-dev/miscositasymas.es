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
import { instagramPostUrl } from '../utilities/instagramPostUrl'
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
      name: 'patternLinks',
      label: 'Enlaces al patrón',
      labels: { singular: 'enlace', plural: 'enlaces' },
      type: 'array',
      fields: [
        {
          name: 'url',
          label: 'URL',
          type: 'text',
          required: true,
          validate: (value: string | null | undefined) => {
            try {
              const url = new URL(value || '')
              if (url.protocol === 'http:' || url.protocol === 'https:') return true
            } catch {
              // Invalid URLs are rejected below.
            }
            return 'Introduce una URL HTTP o HTTPS válida.'
          },
        },
        { name: 'source', label: 'Fuente', type: 'text' },
        { name: 'description', label: 'Descripción', type: 'text' },
      ],
    },
    {
      name: 'instagramUrl',
      label: 'Enlace a la publicación de Instagram',
      type: 'text',
      admin: { description: 'Enlace opcional a la publicación o reel de esta obra.' },
      validate: (value: string | null | undefined) =>
        !value || instagramPostUrl(value)
          ? true
          : 'Introduce una URL válida de una publicación o reel de Instagram.',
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
        description:
          'Fecha mostrada en la obra; para programar su publicación, usa Programar publicación.',
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value }) =>
            siblingData._status === 'published' && !value ? new Date() : value,
        ],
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
    drafts: { schedulePublish: true },
    maxPerDoc: 50,
  },
  hooks: {
    afterChange: [revalidateWork],
    afterDelete: [revalidateWorkDelete],
  },
}
