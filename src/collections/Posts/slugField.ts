import { slugField } from 'payload'

export const postSlugField = slugField({
  slugify: ({ valueToSlugify }) =>
    typeof valueToSlugify === 'string'
      ? valueToSlugify
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
      : undefined,
  overrides: (row) => {
    const checkbox = row.fields[0]
    if ('hooks' in checkbox && checkbox.hooks?.beforeChange?.[0]) {
      const generate = checkbox.hooks.beforeChange[0]
      checkbox.hooks.beforeChange[0] = (args) => {
        if (
          args.operation === 'update' &&
          args.originalDoc?.slug &&
          (args.data?.slug === undefined || args.data.slug === args.originalDoc.slug)
        ) {
          return false
        }
        return generate(args)
      }
    }
    return row
  },
})
