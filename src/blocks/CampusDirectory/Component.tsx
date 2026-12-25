import type { CampusDirectoryBlock as CampusDirectoryBlockProps } from '@/payload-types'

import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'

import { cn } from '@/utilities/ui'

const phoneHref = (number: string) => `tel:${number.replace(/[^+\d]/g, '')}`

export const CampusDirectoryBlock = ({
  campuses,
  displayStyle = 'detailed',
  eyebrow,
  heading,
  intro,
}: CampusDirectoryBlockProps) => {
  const compact = displayStyle === 'compact'

  return (
    <section className="container py-16 md:py-24">
      <div className="max-w-3xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="section-heading mt-3">{heading}</h2>
        {intro && <p className="mt-5 text-lg leading-8 text-muted-foreground">{intro}</p>}
      </div>

      <div
        className={cn(
          'mt-10 grid gap-5',
          compact ? 'md:grid-cols-2' : 'md:grid-cols-2 xl:grid-cols-4',
        )}
      >
        {campuses?.map((campus, index) => (
          <article
            className="group flex min-h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm shadow-slate-950/[0.04] transition duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/[0.08]"
            key={campus.id || `${campus.name}-${index}`}
          >
            <div className="h-1.5 bg-gradient-to-r from-primary via-blue-600 to-emerald-500" />
            <div className="flex flex-1 flex-col p-6 md:p-7">
              {campus.region && (
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  {campus.region}
                </p>
              )}
              <h3 className="mt-2 text-2xl font-semibold tracking-tight">{campus.name}</h3>
              {campus.description && !compact && (
                <p className="mt-4 text-sm leading-6 text-muted-foreground">{campus.description}</p>
              )}

              <div className="mt-6 space-y-3 border-t border-border/70 pt-5 text-sm">
                {campus.address && (
                  <div className="flex gap-3 text-muted-foreground">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{campus.address}</span>
                  </div>
                )}
                {campus.phoneNumbers?.map((phone, phoneIndex) => (
                  <a
                    className="flex gap-3 text-muted-foreground transition hover:text-primary"
                    href={phoneHref(phone.number)}
                    key={phone.id || `${phone.number}-${phoneIndex}`}
                  >
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{phone.number}</span>
                  </a>
                ))}
                {campus.email && (
                  <a
                    className="flex gap-3 text-muted-foreground transition hover:text-primary"
                    href={`mailto:${campus.email}`}
                  >
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="break-all">{campus.email}</span>
                    <ArrowUpRight className="ml-auto h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
