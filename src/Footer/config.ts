import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { footerDefaults } from './defaults'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'brand',
      type: 'group',
      fields: [
        { name: 'showLogo', type: 'checkbox', defaultValue: true },
        { name: 'logo', type: 'upload', relationTo: 'media' },
        { name: 'title', type: 'text', defaultValue: footerDefaults.brand.title },
        { name: 'subtitle', type: 'text', defaultValue: footerDefaults.brand.subtitle },
        {
          name: 'homeURL',
          label: 'Brand link',
          type: 'text',
          defaultValue: footerDefaults.brand.homeURL,
          validate: (value: string | null | undefined) => {
            if (!value) return true
            if (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) return true
            try {
              const url = new URL(value)
              if (url.protocol === 'https:' && !url.username && !url.password) return true
            } catch {
              return 'Enter a site path or an HTTPS URL.'
            }
            return 'Enter a site path or an HTTPS URL.'
          },
        },
        { name: 'description', type: 'textarea', defaultValue: footerDefaults.brand.description },
      ],
    },
    {
      name: 'display',
      type: 'group',
      fields: [
        { name: 'showThemeSelector', type: 'checkbox', defaultValue: true },
        { name: 'themeLabel', type: 'text', defaultValue: footerDefaults.display.themeLabel },
      ],
    },
    {
      name: 'navigation',
      type: 'group',
      fields: [
        { name: 'heading', type: 'text', defaultValue: footerDefaults.navigation.heading },
        { name: 'ariaLabel', label: 'Navigation accessibility label', type: 'text', defaultValue: footerDefaults.navigation.ariaLabel },
      ],
    },
    {
      name: 'navItems',
      type: 'array',
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 6,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Footer/RowLabel#RowLabel',
        },
      },
    },
    {
      name: 'contact',
      type: 'group',
      fields: [
        { name: 'heading', type: 'text', defaultValue: footerDefaults.contact.heading },
        { name: 'showEmail', type: 'checkbox', defaultValue: true },
        { name: 'email', type: 'email', admin: { description: 'Leave blank to use the contact email from Site Settings.' } },
        { name: 'showWhatsApp', type: 'checkbox', defaultValue: true },
        { name: 'whatsappNumber', label: 'WhatsApp number', type: 'text', admin: { description: 'Leave blank to use the number from Site Settings.' } },
        { name: 'whatsappLabel', label: 'WhatsApp link label', type: 'text', defaultValue: footerDefaults.contact.whatsappLabel },
        { name: 'whatsappMessage', label: 'WhatsApp opening message', type: 'textarea', defaultValue: footerDefaults.contact.whatsappMessage },
        { name: 'location', type: 'textarea', defaultValue: footerDefaults.contact.location },
      ],
    },
    {
      name: 'bottom',
      type: 'group',
      fields: [
        {
          name: 'copyright',
          type: 'text',
          defaultValue: footerDefaults.bottom.copyright,
          admin: { description: 'Use {year} to show the current year.' },
        },
        { name: 'tagline', type: 'text', defaultValue: footerDefaults.bottom.tagline },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
