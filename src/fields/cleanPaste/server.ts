import { createServerFeature } from '@payloadcms/richtext-lexical'

export const CleanPasteFeature = createServerFeature({
  feature: { ClientFeature: '@/fields/cleanPaste/client#CleanPasteFeatureClient' },
  key: 'cleanPaste',
})
