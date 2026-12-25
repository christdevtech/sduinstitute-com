import type { LucideIcon } from 'lucide-react'
import type { HighlightsBlock as HighlightsBlockProps } from '@/payload-types'

import {
  Award,
  Briefcase,
  Building2,
  FlaskConical,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Languages,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Users2,
} from 'lucide-react'

import { cn } from '@/utilities/ui'

const icons: Record<string, LucideIcon> = {
  award: Award,
  briefcase: Briefcase,
  building: Building2,
  care: HeartHandshake,
  globe: Globe2,
  graduation: GraduationCap,
  innovation: Lightbulb,
  laboratory: FlaskConical,
  languages: Languages,
  shield: ShieldCheck,
  sparkles: Sparkles,
  users: Users2,
}

const columnClasses = {
  '2': 'md:grid-cols-2',
  '3': 'md:grid-cols-2 xl:grid-cols-3',
  '4': 'md:grid-cols-2 xl:grid-cols-4',
}

export const HighlightsBlock = ({
  columns = '3',
  eyebrow,
  heading,
  intro,
  items,
  tone = 'tinted',
}: HighlightsBlockProps) => {
  const isDark = tone === 'dark'

  return (
    <section
      className={cn('overflow-hidden', {
        'bg-slate-950 text-white': isDark,
        'bg-primary/[0.045]': tone === 'tinted',
      })}
    >
      <div className="container py-16 md:py-24">
        <div className="max-w-3xl">
          {eyebrow && <p className={cn('eyebrow', isDark && 'text-emerald-300')}>{eyebrow}</p>}
          <h2 className={cn('section-heading mt-3', isDark && 'text-white')}>{heading}</h2>
          {intro && (
            <p
              className={cn(
                'mt-5 text-lg leading-8 text-muted-foreground',
                isDark && 'text-white/70',
              )}
            >
              {intro}
            </p>
          )}
        </div>

        <div
          className={cn('mt-10 grid gap-5', columnClasses[columns || '3'] || columnClasses['3'])}
        >
          {items?.map((item, index) => {
            const Icon = icons[item.icon || 'sparkles'] || Sparkles

            return (
              <article
                className={cn(
                  'group relative overflow-hidden rounded-3xl border p-6 transition duration-300 hover:-translate-y-1 md:p-7',
                  isDark
                    ? 'border-white/10 bg-white/[0.06] hover:border-emerald-300/35 hover:bg-white/[0.09]'
                    : 'border-border/70 bg-background shadow-sm shadow-slate-950/[0.04] hover:border-primary/25 hover:shadow-xl hover:shadow-primary/[0.08]',
                )}
                key={item.id || `${item.title}-${index}`}
              >
                <div
                  className={cn(
                    'flex h-12 w-12 items-center justify-center rounded-2xl',
                    isDark ? 'bg-emerald-300/15 text-emerald-300' : 'bg-primary/10 text-primary',
                  )}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                {item.metric && (
                  <p
                    className={cn(
                      'mt-7 text-4xl font-semibold tracking-tight',
                      isDark && 'text-white',
                    )}
                  >
                    {item.metric}
                  </p>
                )}
                <h3
                  className={cn(
                    'text-xl font-semibold tracking-tight',
                    item.metric ? 'mt-2' : 'mt-7',
                  )}
                >
                  {item.title}
                </h3>
                <p
                  className={cn(
                    'mt-3 text-sm leading-6 text-muted-foreground',
                    isDark && 'text-white/65',
                  )}
                >
                  {item.description}
                </p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
