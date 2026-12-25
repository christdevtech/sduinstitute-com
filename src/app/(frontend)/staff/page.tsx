import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { StaffProfileCard } from '@/components/StaffProfileCard'

type Args = {
  searchParams: Promise<{ department?: string }>
}

export const dynamic = 'force-dynamic'

export default async function StaffDirectory({ searchParams }: Args) {
  const { department } = await searchParams
  const payload = await getPayload({ config: configPromise })

  const departments = await payload.find({
    collection: 'departments',
    limit: 100,
    overrideAccess: false,
    pagination: false,
    select: { slug: true, title: true },
  })
  const selectedDepartment = department
    ? departments.docs.find(
        (item) => item.slug === department || String(item.id) === String(department),
      )
    : undefined

  const staff = await payload.find({
    collection: 'staff',
    depth: 1,
    limit: 100,
    pagination: false,
    sort: 'fullName',
    where: {
      and: [
        { isActive: { equals: true } },
        ...(selectedDepartment ? [{ department: { equals: selectedDepartment.id } }] : []),
      ],
    },
  })

  return (
    <main className="pb-24 pt-16">
      <section className="container">
        <div className="max-w-3xl">
          <p className="eyebrow">Faculty & leadership</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">
            Meet the people shaping future healthcare professionals.
          </h1>
          <p className="mt-5 text-lg leading-8 text-muted-foreground">
            Experienced educators, clinicians and administrators committed to practical learning and
            student success.
          </p>
        </div>

        <form
          action="/staff"
          className="mt-10 flex max-w-xl flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:flex-row"
        >
          <label className="sr-only" htmlFor="staff-department">
            Filter by department
          </label>
          <select
            className="h-12 flex-1 rounded-xl border border-border bg-background px-4 text-sm"
            defaultValue={selectedDepartment?.slug || ''}
            id="staff-department"
            name="department"
          >
            <option value="">All departments</option>
            {departments.docs.map((item) => (
              <option key={item.id} value={item.slug || String(item.id)}>
                {item.title}
              </option>
            ))}
          </select>
          <button
            className="h-12 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground"
            type="submit"
          >
            Filter staff
          </button>
        </form>
      </section>

      <section className="container mt-12">
        {staff.docs.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {staff.docs.map((member) => (
              <StaffProfileCard key={member.id} staff={member} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-border p-12 text-center text-muted-foreground">
            No active staff profiles are available for this department yet.
          </div>
        )}
      </section>
    </main>
  )
}

export const metadata: Metadata = {
  title: 'Faculty & Staff | SDU Institute',
  description:
    'Meet the faculty, clinicians and administrative team at St. David University Institute.',
  alternates: { canonical: '/staff' },
}
