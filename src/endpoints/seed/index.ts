import type { CollectionSlug, Payload, PayloadRequest, File } from 'payload'

import { contactForm as contactFormData } from './contact-form'
import { applicationForm as applicationFormData } from './application-form'
import { campusVisitForm as campusVisitFormData } from './campus-visit-form'
import { contact as contactPageData } from './contact-page'
import { admissions } from './admissions-page'
import { about } from './about-page'
import { home } from './home'
import { image1 } from './image-1'
import { image2 } from './image-2'
import { imageHero1 } from './image-hero-1'
import { post1 } from './post-1'
import { post2 } from './post-2'
import { post3 } from './post-3'
import { academicPrograms } from './academic-programs'
import { departments } from './departments'
import { mentorUniversities } from './mentor-universities'
import { staff } from './staff'
import { campusesPage } from './campuses-page'
import { programs } from './programs-page'
import { DEFAULT_WHATSAPP_NUMBER } from '@/utilities/whatsapp'

const collections: CollectionSlug[] = [
  'categories',
  'media',
  'pages',
  'posts',
  'forms',
  'form-submissions',
  'search',
  'academic-programs',
  'departments',
  'mentor-universities',
  'staff',
]
// Next.js revalidation errors are normal when seeding the database without a server running
// i.e. running `yarn seed` locally instead of using the admin UI within an active app
// The app is not running to revalidate the pages and so the API routes are not available
// These error messages can be ignored: `Error hitting revalidate route for...`
export const seed = async ({
  payload,
  req,
}: {
  payload: Payload
  req: PayloadRequest
}): Promise<void> => {
  payload.logger.info('Seeding database...')

  // we need to clear the media directory before seeding
  // as well as the collections and globals
  // this is because while `yarn seed` drops the database
  // the custom `/api/seed` endpoint does not
  payload.logger.info(`— Clearing collections and globals...`)

  // clear the database
  await Promise.all([
    payload.updateGlobal({
      slug: 'header',
      data: { buttons: [], navItems: [] },
      depth: 0,
      context: { disableRevalidate: true },
    }),
    payload.updateGlobal({
      slug: 'footer',
      data: { navItems: [] },
      depth: 0,
      context: { disableRevalidate: true },
    }),
  ])

  await Promise.all(
    collections.map((collection) => payload.db.deleteMany({ collection, req, where: {} })),
  )

  await Promise.all(
    collections
      .filter((collection) => Boolean(payload.collections[collection].config.versions))
      .map((collection) => payload.db.deleteVersions({ collection, req, where: {} })),
  )

  payload.logger.info(`— Seeding demo author and user...`)

  await payload.delete({
    collection: 'users',
    depth: 0,
    where: {
      email: {
        equals: 'demo-author@example.com',
      },
    },
  })

  payload.logger.info(`— Seeding media...`)

  const [image1Buffer, image2Buffer, image3Buffer, hero1Buffer] = await Promise.all([
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-post1.webp',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-post2.webp',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-post3.webp',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-hero1.webp',
    ),
  ])

  const [demoAuthor, image1Doc, image2Doc, image3Doc, imageHomeDoc] = await Promise.all([
    payload.create({
      collection: 'users',
      data: {
        name: 'Demo Author',
        email: 'demo-author@example.com',
        password: 'password',
      },
    }),
    payload.create({
      collection: 'media',
      data: image1,
      file: image1Buffer,
    }),
    payload.create({
      collection: 'media',
      data: image2,
      file: image2Buffer,
    }),
    payload.create({
      collection: 'media',
      data: image2,
      file: image3Buffer,
    }),
    payload.create({
      collection: 'media',
      data: imageHero1,
      file: hero1Buffer,
    }),

    payload.create({
      collection: 'categories',
      data: {
        title: 'Technology',
        breadcrumbs: [
          {
            label: 'Technology',
            url: '/technology',
          },
        ],
      },
    }),

    payload.create({
      collection: 'categories',
      data: {
        title: 'News',
        breadcrumbs: [
          {
            label: 'News',
            url: '/news',
          },
        ],
      },
    }),

    payload.create({
      collection: 'categories',
      data: {
        title: 'Finance',
        breadcrumbs: [
          {
            label: 'Finance',
            url: '/finance',
          },
        ],
      },
    }),
    payload.create({
      collection: 'categories',
      data: {
        title: 'Design',
        breadcrumbs: [
          {
            label: 'Design',
            url: '/design',
          },
        ],
      },
    }),

    payload.create({
      collection: 'categories',
      data: {
        title: 'Software',
        breadcrumbs: [
          {
            label: 'Software',
            url: '/software',
          },
        ],
      },
    }),

    payload.create({
      collection: 'categories',
      data: {
        title: 'Engineering',
        breadcrumbs: [
          {
            label: 'Engineering',
            url: '/engineering',
          },
        ],
      },
    }),
  ])

  payload.logger.info(`— Seeding posts...`)

  // Do not create posts with `Promise.all` because we want the posts to be created in order
  // This way we can sort them by `createdAt` or `publishedAt` and they will be in the expected order
  const post1Doc = await payload.create({
    collection: 'posts',
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: post1({ heroImage: image1Doc, blockImage: image2Doc, author: demoAuthor }),
  })

  const post2Doc = await payload.create({
    collection: 'posts',
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: post2({ heroImage: image2Doc, blockImage: image3Doc, author: demoAuthor }),
  })

  const post3Doc = await payload.create({
    collection: 'posts',
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: post3({ heroImage: image3Doc, blockImage: image1Doc, author: demoAuthor }),
  })

  // update each post with related posts
  await payload.update({
    id: post1Doc.id,
    collection: 'posts',
    data: {
      relatedPosts: [post2Doc.id, post3Doc.id],
    },
  })
  await payload.update({
    id: post2Doc.id,
    collection: 'posts',
    data: {
      relatedPosts: [post1Doc.id, post3Doc.id],
    },
  })
  await payload.update({
    id: post3Doc.id,
    collection: 'posts',
    data: {
      relatedPosts: [post1Doc.id, post2Doc.id],
    },
  })

  payload.logger.info(`— Seeding departments...`)

  const departmentDocs = await Promise.all(
    departments({ featuredImage: image1Doc, metaImage: image2Doc }).map((department) =>
      payload.create({
        collection: 'departments',
        depth: 0,
        context: {
          disableRevalidate: true,
        },
        data: department,
      }),
    ),
  )

  payload.logger.info(`— Seeding mentor universities...`)

  const mentorUniversityDocs = await Promise.all(
    mentorUniversities({ featuredImage: image1Doc, metaImage: image2Doc }).map((university) =>
      payload.create({
        collection: 'mentor-universities',
        depth: 0,
        context: {
          disableRevalidate: true,
        },
        data: university,
      }),
    ),
  )

  payload.logger.info(`— Seeding academic programs...`)

  const academicProgramDocs = await Promise.all(
    academicPrograms({
      featuredImage: image1Doc,
      metaImage: image2Doc,
      nursingDepartment: departmentDocs[0],
      midwiferyDepartment: departmentDocs[1],
      pharmacyDepartment: departmentDocs[2],
      laboratoryTechnologyDepartment: departmentDocs[3],
    }).map((program) =>
      payload.create({
        collection: 'academic-programs',
        depth: 0,
        context: {
          disableRevalidate: true,
        },
        data: program,
      }),
    ),
  )

  payload.logger.info(`— Seeding staff...`)

  const staffDocs = await Promise.all(
    staff({
      featuredImage: image1Doc,
      metaImage: image2Doc,
      nursingDepartment: departmentDocs[0],
      midwiferyDepartment: departmentDocs[1],
      pharmacyDepartment: departmentDocs[2],
      laboratoryTechnologyDepartment: departmentDocs[3],
    }).map((staffMember) =>
      payload.create({
        collection: 'staff',
        depth: 0,
        context: {
          disableRevalidate: true,
        },
        data: staffMember,
      }),
    ),
  )

  payload.logger.info(`— Seeding forms...`)

  const [contactForm, applicationForm, campusVisitForm] = await Promise.all([
    payload.create({
      collection: 'forms',
      depth: 0,
      data: contactFormData,
    }),
    payload.create({
      collection: 'forms',
      depth: 0,
      data: applicationFormData(
        academicProgramDocs.map((program) => ({
          label: program.title,
          value: program.slug || String(program.id),
        })),
      ),
    }),
    payload.create({
      collection: 'forms',
      depth: 0,
      data: campusVisitFormData,
    }),
  ])

  payload.logger.info(`— Seeding pages...`)

  const [_, contactPage, campusPage, admissionsPage, aboutPage, programsPage] = await Promise.all([
    payload.create({
      collection: 'pages',
      depth: 0,
      data: home({ heroImage: imageHomeDoc, metaImage: image2Doc }),
    }),
    payload.create({
      collection: 'pages',
      depth: 0,
      data: contactPageData({
        contactForm: contactForm,
        heroImage: imageHomeDoc,
        metaImage: image2Doc,
      }),
    }),
    payload.create({
      collection: 'pages',
      depth: 0,
      data: campusesPage({
        featuredImage: imageHomeDoc,
        metaImage: image2Doc,
        campusVisitForm: campusVisitForm,
      }),
    }),
    payload.create({
      collection: 'pages',
      depth: 0,
      data: admissions({
        heroImage: imageHomeDoc,
        metaImage: image2Doc,
        applicationForm: applicationForm,
      }),
    }),
    payload.create({
      collection: 'pages',
      depth: 0,
      data: about({
        heroImage: imageHomeDoc,
        metaImage: image2Doc,
        nursingDepartment: departmentDocs[0],
      }),
    }),
    payload.create({
      collection: 'pages',
      depth: 0,
      data: programs({
        heroImage: imageHomeDoc,
        metaImage: image2Doc,
        nursingDepartment: departmentDocs[0],
        midwiferyDepartment: departmentDocs[1],
        pharmacyDepartment: departmentDocs[2],
        laboratoryTechnologyDepartment: departmentDocs[3],
      }),
    }),
  ])

  payload.logger.info(`— Seeding globals...`)

  await Promise.all([
    payload.updateGlobal({
      slug: 'header',
      data: {
        navItems: [
          {
            link: {
              type: 'reference',
              label: 'Academic Programs',
              reference: {
                relationTo: 'pages',
                value: programsPage.id,
              },
            },
          },
          {
            link: {
              type: 'reference',
              label: 'Admissions',
              reference: {
                relationTo: 'pages',
                value: admissionsPage.id,
              },
            },
          },
          {
            link: {
              type: 'reference',
              label: 'Campuses',
              reference: {
                relationTo: 'pages',
                value: campusPage.id,
              },
            },
          },
          {
            link: {
              type: 'reference',
              label: 'About',
              reference: {
                relationTo: 'pages',
                value: aboutPage.id,
              },
            },
          },
          {
            link: {
              type: 'reference',
              label: 'Contact',
              reference: {
                relationTo: 'pages',
                value: contactPage.id,
              },
            },
          },
        ],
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
      data: {
        navItems: [
          {
            link: {
              type: 'custom',
              label: 'Program Directory',
              url: '/academic-programs',
            },
          },
          {
            link: {
              type: 'custom',
              label: 'Admissions',
              url: '/admissions',
            },
          },
          {
            link: {
              type: 'reference',
              label: 'Campuses',
              reference: {
                relationTo: 'pages',
                value: campusPage.id,
              },
            },
          },
          {
            link: {
              type: 'custom',
              label: 'About',
              url: '/about',
            },
          },
          {
            link: {
              type: 'reference',
              label: 'Contact',
              reference: {
                relationTo: 'pages',
                value: contactPage.id,
              },
            },
          },
          {
            link: {
              type: 'custom',
              label: 'Faculty & Staff',
              url: '/staff',
            },
          },
        ],
      },
    }),
    payload.updateGlobal({
      slug: 'site-settings',
      data: {
        contactEmail: 'contact@sduinstitute.com',
        contentRepairVersion: 1,
        whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
      },
    }),
  ])

  payload.logger.info('Seeded database successfully!')
}

async function fetchFileByURL(url: string): Promise<File> {
  const res = await fetch(url, {
    credentials: 'include',
    method: 'GET',
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch file from ${url}, status: ${res.status}`)
  }

  const data = await res.arrayBuffer()

  return {
    name: url.split('/').pop() || `file-${Date.now()}`,
    data: Buffer.from(data),
    mimetype: `image/${url.split('.').pop()}`,
    size: data.byteLength,
  }
}
