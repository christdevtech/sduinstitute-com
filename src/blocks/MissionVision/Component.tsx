'use client'

import type { MissionVisionBlock } from '@/payload-types'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { cn } from '@/utilities/ui'
import { motion } from 'framer-motion'

type Props = { className?: string } & MissionVisionBlock

export const MissionVisionBlockComponent = ({
  className,
  layout = 'sideBySide',
  missionContent,
  missionImage,
  missionTitle,
  visionContent,
  visionImage,
  visionTitle,
}: Props) => {
  const cards = [
    { content: missionContent, image: missionImage, label: 'What guides us', title: missionTitle },
    { content: visionContent, image: visionImage, label: 'Where we are going', title: visionTitle },
  ]

  return (
    <section className={cn('container py-16 md:py-24', className)}>
      <div className="mb-12 max-w-3xl">
        <p className="eyebrow">Our foundation</p>
        <h2 className="section-heading mt-4">Purpose with a practical focus.</h2>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">
          Our direction is rooted in academic quality, compassionate care and meaningful outcomes
          for students and communities.
        </p>
      </div>

      <div
        className={cn(
          'grid gap-6',
          layout === 'sideBySide' ? 'lg:grid-cols-2' : 'mx-auto max-w-4xl',
        )}
      >
        {cards.map((card, index) => (
          <motion.article
            key={card.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: index * 0.08 }}
            className="group overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-sm"
          >
            {card.image && typeof card.image === 'object' && (
              <div className="aspect-[16/8] overflow-hidden">
                <Media
                  resource={card.image}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            )}
            <div className="p-7 md:p-9">
              <p className="eyebrow">{card.label}</p>
              <h3 className="mt-3 text-3xl font-semibold tracking-tight">{card.title}</h3>
              <RichText
                data={card.content}
                enableGutter={false}
                className="mt-5 text-muted-foreground [&_p]:leading-7"
              />
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
