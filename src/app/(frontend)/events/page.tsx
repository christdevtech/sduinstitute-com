import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { EventsCalendarClient } from '@/blocks/EventsCalendar/EventsCalendarClient'

export const dynamic = 'force-dynamic'

export default async function EventsPage() {
  const payload = await getPayload({ config: configPromise })
  const [events, departments] = await Promise.all([
    payload.find({
      collection: 'events',
      depth: 2,
      limit: 100,
      pagination: false,
      sort: 'startDate',
      where: { startDate: { greater_than_equal: new Date().toISOString() } },
    }),
    payload.find({
      collection: 'departments',
      depth: 0,
      limit: 100,
      overrideAccess: false,
      pagination: false,
      sort: 'title',
    }),
  ])

  return (
    <main className="pb-24 pt-16">
      <section className="container">
        <p className="eyebrow">Campus life</p>
        <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-tight md:text-6xl">
          Events, workshops and important moments at SDU.
        </h1>
      </section>
      <EventsCalendarClient
        events={events.docs}
        departments={departments.docs}
        viewType="upcoming"
        showFilters
        showRegistrationStatus
        showSearch
      />
    </main>
  )
}

export const metadata: Metadata = {
  title: 'Events | SDU Institute',
  description: 'Upcoming academic events, workshops and campus activities at SDU Institute.',
  alternates: { canonical: '/events' },
}
