import type { Block } from 'payload'

export const EditorialStory: Block = {
  slug: 'editorialStory',
  interfaceName: 'EditorialStoryBlock',
  labels: {
    singular: 'Editorial story',
    plural: 'Editorial stories',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
    },
    {
      name: 'marker',
      type: 'text',
      admin: {
        description: 'A short visual marker, for example “Our story” or “People first”.',
      },
    },
    {
      name: 'pullQuote',
      type: 'textarea',
      admin: {
        description: 'Optional short statement highlighted alongside the story.',
      },
    },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'visualLeft',
      options: [
        { label: 'Visual on left', value: 'visualLeft' },
        { label: 'Visual on right', value: 'visualRight' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'tone',
      type: 'select',
      defaultValue: 'light',
      options: [
        { label: 'White', value: 'light' },
        { label: 'Soft blue', value: 'tinted' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
