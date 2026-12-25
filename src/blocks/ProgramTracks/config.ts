import type { Block } from 'payload'

export const ProgramTracks: Block = {
  slug: 'programTracks',
  interfaceName: 'ProgramTracksBlock',
  labels: {
    singular: 'Program language tracks',
    plural: 'Program language tracks',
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
      name: 'tracks',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      required: true,
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'language',
          type: 'select',
          defaultValue: 'english',
          required: true,
          options: [
            { label: 'English', value: 'english' },
            { label: 'French', value: 'french' },
            { label: 'Bilingual', value: 'bilingual' },
          ],
        },
        {
          name: 'description',
          type: 'textarea',
          required: true,
        },
        {
          name: 'groups',
          type: 'array',
          minRows: 1,
          required: true,
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
            },
            {
              name: 'duration',
              type: 'text',
            },
            {
              name: 'programs',
              type: 'array',
              minRows: 1,
              required: true,
              admin: {
                initCollapsed: true,
              },
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'registrationFee',
                  type: 'text',
                },
                {
                  name: 'tuition',
                  type: 'text',
                },
                {
                  name: 'applicationSlug',
                  type: 'text',
                  admin: {
                    description:
                      'Optional academic-program slug used to preselect the online application.',
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
