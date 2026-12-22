import type { Field } from 'payload'

export const editorialNotes: Field = {
  name: 'editorialNotes',
  type: 'ui',
  admin: {
    position: 'sidebar',
    components: { Field: '@/admin/EditorialNotes#EditorialNotes' },
  },
}
