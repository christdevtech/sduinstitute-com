import React from 'react'

import type { Page } from '@/payload-types'

import RichText from '@/components/RichText'

type LowImpactHeroType =
  | {
      children?: React.ReactNode
      richText?: never
    }
  | (Omit<Page['hero'], 'richText'> & {
      children?: never
      richText?: Page['hero']['richText']
    })

export const LowImpactHero: React.FC<LowImpactHeroType> = ({ children, richText }) => {
  return (
    <section className="border-b border-border/60 bg-gradient-to-br from-primary/[0.07] via-background to-emerald-500/[0.08] py-16 md:py-24">
      <div className="container">
        <div className="max-w-4xl">
          {children || (richText && <RichText data={richText} enableGutter={false} />)}
        </div>
      </div>
    </section>
  )
}
