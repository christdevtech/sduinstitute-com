import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { Mail, MapPin, Phone, UserRound } from 'lucide-react'
import { notFound } from 'next/navigation'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'

type Args = { params: Promise<{ slug: string }> }

export default async function StaffProfile({ params }: Args) {
  const { slug } = await params
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'staff',
    depth: 2,
    limit: 1,
    pagination: false,
    where: { and: [{ slug: { equals: slug } }, { isActive: { equals: true } }] },
  })
  const staff = result.docs[0]
  if (!staff) notFound()

  return (
    <main className="pb-24">
      <section className="bg-gradient-to-br from-primary via-primary to-slate-950 text-white">
        <div className="container grid gap-10 py-16 md:grid-cols-[18rem_1fr] md:items-center md:py-24">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl">
            {staff.profileImage && typeof staff.profileImage === 'object' ? (
              <Media resource={staff.profileImage} fill imgClassName="object-cover" priority />
            ) : (
              <div className="flex h-full items-center justify-center">
                <UserRound className="h-24 w-24 text-white/35" />
              </div>
            )}
          </div>
          <div>
            <p className="eyebrow text-emerald-300">Faculty profile</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">
              {staff.fullName}
            </h1>
            {staff.position && <p className="mt-4 text-xl text-white/75">{staff.position}</p>}
            {staff.department && typeof staff.department === 'object' && (
              <p className="mt-2 text-sm font-medium text-emerald-300">{staff.department.title}</p>
            )}
          </div>
        </div>
      </section>

      <section className="container grid gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-10">
          {staff.bio && <RichText className="prose-lg" data={staff.bio} enableGutter={false} />}
          {staff.qualifications?.length ? (
            <div>
              <h2 className="text-2xl font-semibold">Qualifications</h2>
              <ul className="mt-4 grid gap-3">
                {staff.qualifications.map((item, index) => (
                  <li className="rounded-2xl bg-muted px-5 py-4" key={item.id || index}>
                    {item.qualification}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {staff.specializations?.length ? (
            <div>
              <h2 className="text-2xl font-semibold">Areas of expertise</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {staff.specializations.map((item, index) => (
                  <span
                    className="rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary"
                    key={item.id || index}
                  >
                    {item.specialization}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <aside className="h-fit rounded-3xl border border-border/70 bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Contact</h2>
          <div className="mt-5 space-y-4 text-sm">
            {staff.contactInfo?.email && (
              <a
                className="flex gap-3 text-muted-foreground hover:text-primary"
                href={`mailto:${staff.contactInfo.email}`}
              >
                <Mail className="h-4 w-4" />
                {staff.contactInfo.email}
              </a>
            )}
            {staff.contactInfo?.phone && (
              <a
                className="flex gap-3 text-muted-foreground hover:text-primary"
                href={`tel:${staff.contactInfo.phone}`}
              >
                <Phone className="h-4 w-4" />
                {staff.contactInfo.phone}
              </a>
            )}
            {staff.contactInfo?.office && (
              <p className="flex gap-3 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {staff.contactInfo.office}
              </p>
            )}
          </div>
        </aside>
      </section>
    </main>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'staff',
    depth: 1,
    limit: 1,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  const staff = result.docs[0]
  if (!staff) return { title: 'Staff profile not found' }
  return {
    title: `${staff.fullName} | SDU Institute`,
    description:
      staff.meta?.description ||
      `${staff.fullName}, ${staff.position || 'faculty member'} at St. David University Institute.`,
    alternates: { canonical: `/staff/${slug}` },
  }
}
