import type { ProgramTracksBlock as ProgramTracksBlockProps } from '@/payload-types'

import { ArrowUpRight, Check, Languages } from 'lucide-react'
import Link from 'next/link'

import { cn } from '@/utilities/ui'

const trackStyles = {
  bilingual: 'from-violet-600 to-primary',
  english: 'from-primary to-blue-700',
  french: 'from-emerald-600 to-teal-700',
}

export const ProgramTracksBlock = ({
  eyebrow,
  heading,
  intro,
  tracks,
}: ProgramTracksBlockProps) => {
  return (
    <section className="container py-16 md:py-24">
      <div className="max-w-3xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="section-heading mt-3">{heading}</h2>
        {intro && <p className="mt-5 text-lg leading-8 text-muted-foreground">{intro}</p>}
      </div>

      <div className="mt-10 grid gap-6 xl:grid-cols-2">
        {tracks?.map((track, index) => (
          <article
            className="overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-sm shadow-slate-950/[0.05]"
            key={track.id || `${track.label}-${index}`}
          >
            <div
              className={cn(
                'bg-gradient-to-br p-7 text-white md:p-9',
                trackStyles[track.language || 'english'],
              )}
            >
              <Languages className="h-8 w-8 text-white/75" aria-hidden="true" />
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-white/65">
                {track.language === 'french'
                  ? 'French pathway'
                  : track.language === 'bilingual'
                    ? 'Bilingual pathway'
                    : 'English pathway'}
              </p>
              <h3 className="mt-2 text-3xl font-semibold tracking-tight">{track.label}</h3>
              <p className="mt-4 leading-7 text-white/75">{track.description}</p>
            </div>

            <div className="space-y-8 p-7 md:p-9">
              {track.groups?.map((group, groupIndex) => (
                <div key={group.id || `${group.title}-${groupIndex}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/70 pb-3">
                    <h4 className="text-lg font-semibold">{group.title}</h4>
                    {group.duration && (
                      <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                        {group.duration}
                      </span>
                    )}
                  </div>
                  <ul className="mt-2 divide-y divide-border/60">
                    {group.programs?.map((program, programIndex) => (
                      <li
                        className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                        key={program.id || `${program.title}-${programIndex}`}
                      >
                        <div className="flex min-w-0 gap-3">
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <div>
                            <p className="font-medium">{program.title}</p>
                            {(program.registrationFee || program.tuition) && (
                              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                {program.registrationFee &&
                                  `Registration: ${program.registrationFee}`}
                                {program.registrationFee && program.tuition && ' · '}
                                {program.tuition && `Tuition: ${program.tuition}`}
                              </p>
                            )}
                          </div>
                        </div>
                        {program.applicationSlug && (
                          <Link
                            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                            href={`/apply?program=${encodeURIComponent(program.applicationSlug)}`}
                          >
                            Apply <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
