import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import React from 'react'

export const MediumImpactHero: React.FC<Page['hero']> = ({ links, media, richText }) => (
  <section className="py-12 md:py-20">
    <div className="container mb-10">
      {richText && <RichText className="max-w-4xl text-lg" data={richText} enableGutter={false} />}
      {Array.isArray(links) && links.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-3">
          {links.map(({ link }, index) => (
            <li key={index}>
              <CMSLink {...link} size="lg" />
            </li>
          ))}
        </ul>
      )}
    </div>
    <div className="container">
      {media && typeof media === 'object' && (
        <div>
          <Media
            className="overflow-hidden rounded-3xl shadow-2xl shadow-primary/10"
            imgClassName="aspect-[16/7] w-full object-cover"
            priority
            resource={media}
          />
          {media.caption && (
            <div className="mt-3">
              <RichText data={media.caption} enableGutter={false} />
            </div>
          )}
        </div>
      )}
    </div>
  </section>
)
