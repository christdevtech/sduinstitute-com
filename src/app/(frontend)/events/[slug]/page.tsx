import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { Calendar, Clock, Mail, MapPin, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { Button } from '@/components/ui/button'
import { DEFAULT_WHATSAPP_NUMBER } from '@/utilities/whatsapp'
import { formatDateTime } from '@/utilities/formatDateTime'
import { getWhatsAppURL } from '@/utilities/whatsapp'

type Args = { params: Promise<{ slug: string }> }

export default async function EventPage({ params }: Args) {
  const { slug } = await params
  const payload = await getPayload({ config: configPromise })
  const [result, settings] = await Promise.all([
    payload.find({
      collection: 'events',
      depth: 2,
      limit: 1,
      pagination: false,
      where: { slug: { equals: slug } },
    }),
    payload.findGlobal({ slug: 'site-settings', depth: 0 }),
  ])
  const event = result.docs[0]
  if (!event) notFound()

  const registrationURL = getWhatsAppURL({
    number: settings.whatsappNumber || DEFAULT_WHATSAPP_NUMBER,
    message: `Hello St. David University Institute. I would like to register for ${event.title}.`,
  })

  return (
    <main className="pb-24">
      <section className="bg-slate-950 text-white">
        <div className="container grid gap-10 py-16 lg:grid-cols-[1fr_26rem] lg:items-center lg:py-24">
          <div>
            <p className="eyebrow text-emerald-400">{event.eventType || 'SDU event'}</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">
              {event.title}
            </h1>
            <div className="mt-7 flex flex-wrap gap-5 text-sm text-white/70">
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {formatDateTime(event.startDate)}
              </span>
              {event.endDate && (
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Ends {formatDateTime(event.endDate)}
                </span>
              )}
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {event.location}
              </span>
            </div>
          </div>
          {event.eventImage && typeof event.eventImage === 'object' && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
              <Media resource={event.eventImage} fill imgClassName="object-cover" priority />
            </div>
          )}
        </div>
      </section>

      <section className="container grid gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          {event.description && (
            <RichText className="prose-lg" data={event.description} enableGutter={false} />
          )}
        </div>
        <aside
          id="registration"
          className="h-fit scroll-mt-28 rounded-3xl border border-border/70 bg-card p-6 shadow-sm"
        >
          <h2 className="text-xl font-semibold">Event information</h2>
          {event.registrationRequired ? (
            <>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Registration is required for this event.
              </p>
              <Button
                asChild
                className="mt-6 w-full bg-emerald-500 text-slate-950 hover:bg-emerald-400"
              >
                <Link href={registrationURL} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Register on WhatsApp
                </Link>
              </Button>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              No advance registration is required.
            </p>
          )}
          {event.contactInfo?.email && (
            <a
              className="mt-5 flex items-center gap-2 text-sm text-primary"
              href={`mailto:${event.contactInfo.email}`}
            >
              <Mail className="h-4 w-4" />
              Contact the organizer
            </a>
          )}
        </aside>
      </section>
    </main>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'events',
    depth: 1,
    limit: 1,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  const event = result.docs[0]
  if (!event) return { title: 'Event not found' }
  return {
    title: `${event.title} | SDU Institute`,
    description:
      event.meta?.description ||
      `Event details for ${event.title} at St. David University Institute.`,
    alternates: { canonical: `/events/${slug}` },
  }
}
