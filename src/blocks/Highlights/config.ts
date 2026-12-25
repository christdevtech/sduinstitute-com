import type { Block } from 'payload'

export const Highlights: Block = {
  slug: 'highlights',
  interfaceName: 'HighlightsBlock',
  labels: {
    singular: 'Highlights grid',
    plural: 'Highlights grids',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      admin: {
        description: 'A short label shown above the section heading.',
      },
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
    },
    {
      name: 'intro',
      type: 'textarea',
    },
    {
      name: 'items',
      type: 'array',
      minRows: 2,
      maxRows: 8,
      required: true,
      admin: {
        initCollapsed: true,
        description: 'Use one focused benefit, value, facility, or outcome per card.',
      },
      fields: [
        {
          name: 'icon',
          type: 'select',
          defaultValue: 'sparkles',
          required: true,
          options: [
            { label: 'Achievement', value: 'award' },
            { label: 'Career', value: 'briefcase' },
            { label: 'Campus', value: 'building' },
            { label: 'Laboratory', value: 'laboratory' },
            { label: 'Global', value: 'globe' },
            { label: 'Graduation', value: 'graduation' },
            { label: 'Care', value: 'care' },
            { label: 'Languages', value: 'languages' },
            { label: 'Innovation', value: 'innovation' },
            { label: 'Trust', value: 'shield' },
            { label: 'Community', value: 'users' },
            { label: 'General highlight', value: 'sparkles' },
          ],
        },
        {
          name: 'metric',
          type: 'text',
          admin: {
            description: 'Optional prominent value, for example “100%” or “4 campuses”.',
          },
        },
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          required: true,
        },
      ],
    },
    {
      name: 'columns',
      type: 'select',
      defaultValue: '3',
      options: [
        { label: 'Two columns', value: '2' },
        { label: 'Three columns', value: '3' },
        { label: 'Four columns', value: '4' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'tone',
      type: 'select',
      defaultValue: 'tinted',
      options: [
        { label: 'White', value: 'light' },
        { label: 'Soft blue', value: 'tinted' },
        { label: 'Dark', value: 'dark' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
