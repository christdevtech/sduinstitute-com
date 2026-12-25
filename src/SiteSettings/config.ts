import type { GlobalConfig } from 'payload'

import { revalidateSiteSettings } from './hooks/revalidateSiteSettings'
import { authenticated } from '@/access/authenticated'
import { DEFAULT_WHATSAPP_NUMBER } from '@/utilities/whatsapp'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  access: {
    read: () => true,
    update: authenticated,
  },
  admin: {
    group: 'Website',
  },
  fields: [
    {
      name: 'contactEmail',
      type: 'email',
      defaultValue: 'contact@sduinstitute.com',
      label: 'Public contact email',
      required: true,
    },
    {
      name: 'whatsappNumber',
      type: 'text',
      admin: {
        description: 'Include the country code. Example: +237670503099',
      },
      defaultValue: DEFAULT_WHATSAPP_NUMBER,
      label: 'WhatsApp number',
      required: true,
      validate: (value: null | string | undefined) => {
        if (!value) return 'A WhatsApp number is required.'
        return /^\+?[1-9]\d{7,14}$/.test(value.replace(/[\s()-]/g, ''))
          ? true
          : 'Enter an international number, including the country code.'
      },
    },
    {
      name: 'contentRepairVersion',
      type: 'number',
      defaultValue: 0,
      admin: {
        hidden: true,
      },
    },
  ],
  hooks: {
    afterChange: [revalidateSiteSettings],
  },
}
