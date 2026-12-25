import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'

const getPagesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const siteURL = (
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL ||
      'https://sduinstitute.com'
    ).replace(/\/$/, '')

    const [pages, programs, departments, staff, events] = await Promise.all([
      payload.find({
        collection: 'pages',
        overrideAccess: false,
        draft: false,
        depth: 0,
        limit: 1000,
        pagination: false,
        where: { _status: { equals: 'published' } },
        select: { slug: true, updatedAt: true },
      }),
      payload.find({
        collection: 'academic-programs',
        overrideAccess: false,
        draft: false,
        depth: 0,
        limit: 1000,
        pagination: false,
        where: { _status: { equals: 'published' } },
        select: { slug: true, updatedAt: true },
      }),
      payload.find({
        collection: 'departments',
        overrideAccess: false,
        draft: false,
        depth: 0,
        limit: 1000,
        pagination: false,
        where: { _status: { equals: 'published' } },
        select: { slug: true, updatedAt: true },
      }),
      payload.find({
        collection: 'staff',
        depth: 0,
        limit: 1000,
        pagination: false,
        where: { isActive: { equals: true } },
        select: { slug: true, updatedAt: true },
      }),
      payload.find({
        collection: 'events',
        depth: 0,
        limit: 1000,
        pagination: false,
        select: { slug: true, updatedAt: true },
      }),
    ])

    const dateFallback = new Date().toISOString()
    const entries = [
      { loc: `${siteURL}/apply`, lastmod: dateFallback },
      { loc: `${siteURL}/academic-programs`, lastmod: dateFallback },
      { loc: `${siteURL}/departments`, lastmod: dateFallback },
      { loc: `${siteURL}/staff`, lastmod: dateFallback },
      { loc: `${siteURL}/events`, lastmod: dateFallback },
      { loc: `${siteURL}/search`, lastmod: dateFallback },
      ...pages.docs
        .filter((page) => Boolean(page.slug))
        .map((page) => ({
          loc: page.slug === 'home' ? `${siteURL}/` : `${siteURL}/${page.slug}`,
          lastmod: page.updatedAt || dateFallback,
        })),
      ...programs.docs
        .filter((program) => Boolean(program.slug))
        .map((program) => ({
          loc: `${siteURL}/academic-programs/${program.slug}`,
          lastmod: program.updatedAt || dateFallback,
        })),
      ...departments.docs
        .filter((department) => Boolean(department.slug))
        .map((department) => ({
          loc: `${siteURL}/departments/${department.slug}`,
          lastmod: department.updatedAt || dateFallback,
        })),
      ...staff.docs
        .filter((member) => Boolean(member.slug))
        .map((member) => ({
          loc: `${siteURL}/staff/${member.slug}`,
          lastmod: member.updatedAt || dateFallback,
        })),
      ...events.docs
        .filter((event) => Boolean(event.slug))
        .map((event) => ({
          loc: `${siteURL}/events/${event.slug}`,
          lastmod: event.updatedAt || dateFallback,
        })),
    ]

    return Array.from(new Map(entries.map((entry) => [entry.loc, entry])).values())
  },
  ['pages-sitemap-v2'],
  { tags: ['pages-sitemap'] },
)

export async function GET() {
  return getServerSideSitemap(await getPagesSitemap())
}
