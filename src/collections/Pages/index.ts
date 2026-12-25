import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { AcademicCalendar } from '../../blocks/AcademicCalendar/config'
import { AcademicPrograms } from '../../blocks/AcademicPrograms/config'
import { AdmissionsGuide } from '../../blocks/AdmissionsGuide/config'
import { AdmissionsInfo } from '../../blocks/AdmissionsInfo/config'
import { Archive } from '../../blocks/ArchiveBlock/config'
import { CampusDirectory } from '../../blocks/CampusDirectory/config'
import { CallToAction } from '../../blocks/CallToAction/config'
import { Content } from '../../blocks/Content/config'
import { DepartmentOverview } from '../../blocks/DepartmentOverview/config'
import { EditorialStory } from '../../blocks/EditorialStory/config'
import { EventsCalendar } from '../../blocks/EventsCalendar/config'
import { FormBlock } from '../../blocks/Form/config'
import { Highlights } from '../../blocks/Highlights/config'
import { ImageText } from '../../blocks/ImageText/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { MentorUniversities } from '../../blocks/MentorUniversities/config'
import { MissionVision } from '../../blocks/MissionVision/config'
import { ProgramPathway } from '../../blocks/ProgramPathway/config'
import { ProgramTracks } from '../../blocks/ProgramTracks/config'
import { UniversityOrganigram } from '../../blocks/UniversityOrganigram/config'
import { hero } from '@/heros/config'
import { slugField } from '@/fields/slug'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    defaultColumns: ['title', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) => {
        const path = generatePreviewPath({
          slug: typeof data?.slug === 'string' ? data.slug : '',
          collection: 'pages',
          req,
        })

        return path
      },
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: typeof data?.slug === 'string' ? data.slug : '',
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [hero],
          label: 'Hero',
        },
        {
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              blocks: [
                AcademicCalendar,
                AcademicPrograms,
                AdmissionsGuide,
                AdmissionsInfo,
                CampusDirectory,
                CallToAction,
                Content,
                DepartmentOverview,
                EditorialStory,
                EventsCalendar,
                Highlights,
                ImageText,
                MediaBlock,
                MentorUniversities,
                MissionVision,
                ProgramPathway,
                ProgramTracks,
                UniversityOrganigram,
                Archive,
                FormBlock,
              ],
              required: true,
              admin: {
                initCollapsed: true,
              },
            },
          ],
          label: 'Content',
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    ...slugField(),
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100, // We set this interval for optimal live preview
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
