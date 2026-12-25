import type { Block } from 'payload'

export const CampusDirectory: Block = {
  slug: 'campusDirectory',
  interfaceName: 'CampusDirectoryBlock',
  labels: {
    singular: 'Campus directory',
    plural: 'Campus directories',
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
      name: 'intro',
      type: 'textarea',
    },
    {
      name: 'campuses',
      type: 'array',
      minRows: 1,
      maxRows: 12,
      required: true,
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
        {
          name: 'region',
          type: 'text',
        },
        {
          name: 'address',
          type: 'text',
        },
        {
          name: 'description',
          type: 'textarea',
        },
        {
          name: 'phoneNumbers',
          type: 'array',
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'number',
              type: 'text',
              required: true,
            },
          ],
        },
        {
          name: 'email',
          type: 'email',
        },
      ],
    },
    {
      name: 'displayStyle',
      type: 'select',
      defaultValue: 'detailed',
      options: [
        { label: 'Detailed cards', value: 'detailed' },
        { label: 'Compact contact cards', value: 'compact' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
