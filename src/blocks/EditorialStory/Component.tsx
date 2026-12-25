import type { EditorialStoryBlock as EditorialStoryBlockProps } from '@/payload-types'

import { Quote } from 'lucide-react'

import { cn } from '@/utilities/ui'

export const EditorialStoryBlock = ({
  body,
  eyebrow,
  heading,
  layout = 'visualLeft',
  marker,
  pullQuote,
  tone = 'light',
}: EditorialStoryBlockProps) => {
  const visualFirst = layout === 'visualLeft'

  return (
    <section className={cn(tone === 'tinted' && 'bg-primary/[0.045]')}>
      <div className="container py-16 md:py-24">
        <div className="grid items-stretch gap-8 lg:grid-cols-[minmax(18rem,0.78fr)_minmax(0,1.22fr)] lg:gap-14">
          <div
            className={cn(
              'relative min-h-72 overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-blue-900 to-slate-950 p-8 text-white shadow-2xl shadow-primary/15 md:p-10',
              !visualFirst && 'lg:order-2',
            )}
          >
            <div className="absolute -right-14 -top-14 h-52 w-52 rounded-full border border-white/10" />
            <div className="absolute -bottom-20 -left-12 h-64 w-64 rounded-full bg-emerald-400/10 blur-2xl" />
            {marker && (
              <p className="relative text-sm font-semibold uppercase tracking-[0.18em] text-emerald-300">
                {marker}
              </p>
            )}
            <Quote className="relative mt-12 h-9 w-9 text-white/35" aria-hidden="true" />
            <p className="relative mt-5 max-w-lg text-2xl font-medium leading-9 tracking-tight md:text-3xl md:leading-10">
              {pullQuote || heading}
            </p>
          </div>

          <div className={cn('flex flex-col justify-center', !visualFirst && 'lg:order-1')}>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 className="section-heading mt-3">{heading}</h2>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">{body}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
