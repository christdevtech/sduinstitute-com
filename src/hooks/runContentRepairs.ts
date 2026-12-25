import type { Payload } from 'payload'
import type { Form, Page } from '@/payload-types'

import { CAMPUS_OPTIONS } from '@/constants/campuses'
import { modernizePageLayout } from '@/utilities/modernizePageLayout'
import { DEFAULT_WHATSAPP_NUMBER } from '@/utilities/whatsapp'

const CONTENT_REPAIR_VERSION = 4

const stringReplacements = new Map([
  ['info@stdaviduniversity.com', 'contact@sduinstitute.com'],
  ['admissions@stdaviduniversity.com', 'contact@sduinstitute.com'],
  [
    'Well-equipped laboratories, practical halls, student hostels, and recreational facilities across 6 campuses in Limbé, Buea, Douala, and Mbouida.',
    'Well-equipped laboratories, practical halls, student hostels, and recreational facilities across four campuses in Douala, Buea, Bafoussam, and Maroua.',
  ],
  [
    'From our humble beginnings, we have grown to become a multi-campus institution with locations in Buea and Douala, serving students from across Cameroon and neighboring countries.',
    'From our humble beginnings, we have grown to become a multi-campus institution with locations in Douala, Buea, Bafoussam and Maroua, serving students from across Cameroon and neighboring countries.',
  ],
  [
    "St. David's University Institute operates from two main campuses in Cameroon to serve students nationwide.",
    'Our main contact offices are at the Douala and Buea campuses. SDU Institute also serves students from its Bafoussam and Maroua campuses.',
  ],
])

const repairValue = (value: unknown): unknown => {
  if (typeof value === 'string') return stringReplacements.get(value) || value
  if (Array.isArray(value)) return value.map(repairValue)
  if (!value || typeof value !== 'object') return value

  const repaired = Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, repairValue(child)]),
  )

  if (
    repaired.url === '/admissions' &&
    typeof repaired.label === 'string' &&
    /apply|application/i.test(repaired.label)
  ) {
    repaired.url = '/apply'
  }

  return repaired
}

const getRelationID = (value: unknown): string => {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (value && typeof value === 'object' && 'id' in value) return String(value.id)
  return ''
}

const removeDuplicateContactForm = (layout: Page['layout']): Page['layout'] => {
  const formIDs = new Set<string>()

  return layout.filter((block) => {
    if (block.blockType !== 'formBlock' || !('form' in block)) return true
    const formID = getRelationID(block.form)
    if (!formID || !formIDs.has(formID)) {
      if (formID) formIDs.add(formID)
      return true
    }
    return false
  })
}

export const runContentRepairs = async (payload: Payload): Promise<void> => {
  // Keep application startup deterministic in the test environment. Production repairs are
  // idempotent and tracked through the Site Settings version marker below.
  if (process.env.NODE_ENV === 'test' || process.env.npm_lifecycle_event === 'build') return

  try {
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
    if ((settings.contentRepairVersion || 0) >= CONTENT_REPAIR_VERSION) return

    payload.logger.info(`Running website content repair v${CONTENT_REPAIR_VERSION}`)
    const repairContext = { disableRevalidate: process.env.NODE_ENV === 'development' }

    const programs = await payload.find({
      collection: 'academic-programs',
      depth: 0,
      limit: 1000,
      pagination: false,
      sort: 'title',
      select: { slug: true, title: true },
    })
    const programOptions = programs.docs.map((program) => ({
      label: program.title,
      value: program.slug || String(program.id),
    }))

    const forms = await payload.find({
      collection: 'forms',
      depth: 0,
      limit: 100,
      pagination: false,
    })
    for (const form of forms.docs) {
      const fields: Form['fields'] = form.fields?.map((field) => {
        if (form.title === 'Online Application Form' && field.blockType === 'select') {
          if (field.name === 'program') return { ...field, options: programOptions }
          if (field.name === 'campus') return { ...field, options: [...CAMPUS_OPTIONS] }
        }
        if (
          form.title === 'Schedule a Campus Visit' &&
          field.blockType === 'select' &&
          field.name === 'campus'
        ) {
          return { ...field, options: [...CAMPUS_OPTIONS] }
        }
        if (
          form.title === 'Contact Form' &&
          'name' in field &&
          field.name === 'phone' &&
          field.blockType === 'number'
        ) {
          const { defaultValue, ...rest } = field
          return {
            ...rest,
            blockType: 'text' as const,
            defaultValue: defaultValue == null ? undefined : String(defaultValue),
          }
        }
        return field
      })

      await payload.update({
        collection: 'forms',
        id: form.id,
        data: { fields },
        context: { disableRevalidate: true },
      })
    }

    const pages = await payload.find({
      collection: 'pages',
      depth: 0,
      limit: 1000,
      pagination: false,
    })
    for (const page of pages.docs) {
      const repairedLayout = modernizePageLayout(
        page.slug || '',
        repairValue(page.layout) as Page['layout'],
      ) as unknown as Page['layout']
      const normalizedLayout =
        page.slug === 'home'
          ? (repairedLayout
              .filter((block) => block.blockType !== 'admissionsInfo')
              .map((block) =>
                block.blockType === 'academicPrograms'
                  ? {
                      ...block,
                      itemsPerPage: 6,
                      showApplicationCTA: true,
                      showFilters: false,
                      showSearch: false,
                    }
                  : block,
              ) as Page['layout'])
          : repairedLayout
      await payload.update({
        collection: 'pages',
        id: page.id,
        context: repairContext,
        data: {
          hero: repairValue(page.hero) as Page['hero'],
          layout:
            page.slug === 'contact'
              ? removeDuplicateContactForm(normalizedLayout)
              : normalizedLayout,
        },
      })
    }

    const staff = await payload.find({
      collection: 'staff',
      depth: 0,
      limit: 1000,
      pagination: false,
    })
    for (const member of staff.docs) {
      if (member.contactInfo?.email?.endsWith('@stdaviduniversity.com')) {
        await payload.update({
          collection: 'staff',
          id: member.id,
          data: { contactInfo: { ...member.contactInfo, email: 'contact@sduinstitute.com' } },
        })
      }
    }

    const partners = await payload.find({
      collection: 'mentor-universities',
      depth: 0,
      limit: 1000,
      pagination: false,
    })
    for (const partner of partners.docs) {
      if (partner.slug === 'university-of-bamenda' && partner.website?.url !== 'https://uniba.cm') {
        await payload.update({
          collection: 'mentor-universities',
          id: partner.id,
          data: { website: { ...partner.website, type: 'custom', url: 'https://uniba.cm' } },
        })
      }
      if (partner.slug === 'hipdet-university-bamenda' && partner.isActive !== false) {
        await payload.update({
          collection: 'mentor-universities',
          id: partner.id,
          data: { isActive: false },
        })
      }
    }

    const nursingTopUp = programs.docs.find((program) => program.slug === 'bsc-nursing-top-up')
    if (nursingTopUp) {
      await payload.update({
        collection: 'academic-programs',
        id: nursingTopUp.id,
        data: { programType: 'Degree-TopUp' },
      })
    }

    const [header, footer] = await Promise.all([
      payload.findGlobal({ slug: 'header', depth: 0 }),
      payload.findGlobal({ slug: 'footer', depth: 0 }),
    ])
    const headerNavItems = header.navItems?.map((item) =>
      item.link.label === 'Academic Programs'
        ? {
            ...item,
            link: {
              ...item.link,
              label: 'Academic Programs',
              reference: null,
              type: 'custom' as const,
              url: '/academic-programs',
            },
          }
        : item,
    )
    const footerNavItems = footer.navItems?.map((item) => {
      if (item.link.label === 'Academic Programs' && item.link.url === '/academic-programs') {
        return { ...item, link: { ...item.link, label: 'Program Directory' } }
      }
      if (item.link.label === 'Admin') {
        return {
          ...item,
          link: {
            ...item.link,
            label: 'Faculty & Staff',
            reference: null,
            type: 'custom' as const,
            url: '/staff',
          },
        }
      }
      return item
    })

    await Promise.all([
      payload.updateGlobal({
        slug: 'header',
        context: repairContext,
        data: {
          navItems: headerNavItems,
          buttons: [
            {
              link: {
                type: 'custom',
                appearance: 'default',
                label: 'Apply now',
                url: '/apply',
              },
            },
          ],
        },
      }),
      payload.updateGlobal({
        slug: 'footer',
        context: repairContext,
        data: { navItems: footerNavItems },
      }),
      payload.updateGlobal({
        slug: 'site-settings',
        context: repairContext,
        data: {
          contactEmail: settings.contactEmail || 'contact@sduinstitute.com',
          whatsappNumber: settings.whatsappNumber || DEFAULT_WHATSAPP_NUMBER,
        },
      }),
    ])

    await payload.delete({ collection: 'search', where: {} })
    const searchableCollections = [
      'pages',
      'posts',
      'academic-programs',
      'departments',
      'events',
    ] as const
    for (const collection of searchableCollections) {
      const documents = await payload.find({
        collection,
        depth: 0,
        limit: 1000,
        pagination: false,
        select: { title: true },
      })
      for (const document of documents.docs) {
        await payload.update({
          collection,
          id: document.id,
          data: { title: document.title },
          context: { disableRevalidate: true },
        })
      }
    }

    await payload.updateGlobal({
      slug: 'site-settings',
      data: { contentRepairVersion: CONTENT_REPAIR_VERSION },
      context: { disableRevalidate: true },
    })
    payload.logger.info(`Website content repair v${CONTENT_REPAIR_VERSION} complete`)
  } catch (error) {
    payload.logger.error({
      err: error,
      msg: 'Website content repair failed; it will retry on restart.',
    })
  }
}
