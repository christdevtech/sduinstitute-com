import type { RequiredDataFromCollectionSlug } from 'payload'
import { CAMPUS_OPTIONS } from '@/constants/campuses'

type ProgramOption = { label: string; value: string }

export const applicationForm = (
  programOptions: ProgramOption[],
): RequiredDataFromCollectionSlug<'forms'> => ({
  title: 'Online Application Form',
  confirmationMessage: {
    root: {
      type: 'root',
      children: [
        {
          type: 'heading',
          children: [
            {
              type: 'text',
              detail: 0,
              format: 0,
              mode: 'normal',
              style: '',
              text: 'Thank you for your application! We will contact you soon.',
              version: 1,
            },
          ],
          direction: 'ltr',
          format: '',
          indent: 0,
          tag: 'h2',
          version: 1,
        },
      ],
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
    },
  },
  confirmationType: 'message',
  emails: [
    {
      emailFrom: '"SDU Institute Website" <noreply@sduinstitute.com>',
      emailTo: 'contact@sduinstitute.com',
      replyTo: '{{email}}',
      message: {
        root: {
          type: 'root',
          children: [
            {
              type: 'paragraph',
              children: [
                {
                  type: 'text',
                  detail: 0,
                  format: 0,
                  mode: 'normal',
                  style: '',
                  text: 'A new online application was received.\n\n{{*:table}}',
                  version: 1,
                },
              ],
              direction: 'ltr',
              format: '',
              indent: 0,
              textFormat: 0,
              version: 1,
            },
          ],
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        },
      },
      subject: 'New online application',
    },
    {
      emailFrom: '"St. David University Institute" <noreply@sduinstitute.com>',
      emailTo: '{{email}}',
      replyTo: 'contact@sduinstitute.com',
      message: {
        root: {
          type: 'root',
          children: [
            {
              type: 'paragraph',
              children: [
                {
                  type: 'text',
                  detail: 0,
                  format: 0,
                  mode: 'normal',
                  style: '',
                  text: 'Your application has been received successfully.',
                  version: 1,
                },
              ],
              direction: 'ltr',
              format: '',
              indent: 0,
              textFormat: 0,
              version: 1,
            },
          ],
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        },
      },
      subject: 'We received your application',
    },
  ],
  fields: [
    {
      name: 'fullName',
      blockName: 'fullName',
      blockType: 'text',
      label: 'Full Name',
      required: true,
      width: 100,
    },
    {
      name: 'email',
      blockName: 'email',
      blockType: 'email',
      label: 'Email Address',
      required: true,
      width: 100,
    },
    {
      name: 'phone',
      blockName: 'phone',
      blockType: 'text',
      label: 'Phone Number',
      required: true,
      width: 100,
    },
    {
      name: 'program',
      blockName: 'program',
      blockType: 'select',
      label: 'Program of Interest',
      required: true,
      width: 100,
      options: programOptions,
    },
    {
      name: 'campus',
      blockName: 'campus',
      blockType: 'select',
      label: 'Preferred Campus',
      required: true,
      width: 100,
      options: [...CAMPUS_OPTIONS],
    },
    {
      name: 'previousEducation',
      blockName: 'previousEducation',
      blockType: 'textarea',
      label: 'Previous Education',
      required: true,
      width: 100,
    },
    {
      name: 'message',
      blockName: 'message',
      blockType: 'textarea',
      label: 'Additional Information',
      required: false,
      width: 100,
    },
  ],
  redirect: undefined,
  submitButtonLabel: 'Submit Application',
})
