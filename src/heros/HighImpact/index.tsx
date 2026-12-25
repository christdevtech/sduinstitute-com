'use client'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import { motion } from 'framer-motion'
import React, { useEffect } from 'react'

export const HighImpactHero: React.FC<Page['hero']> = ({ links, media, richText, title }) => {
  const { setHeaderTheme } = useHeaderTheme()

  useEffect(() => {
    setHeaderTheme('dark')
  }, [setHeaderTheme])

  return (
    <section
      className="relative isolate flex min-h-[70vh] items-end overflow-hidden bg-slate-950 text-white md:min-h-[44rem]"
      data-theme="dark"
    >
      <div className="absolute inset-0 select-none">
        {media && typeof media === 'object' && (
          <Media fill imgClassName="object-cover" priority resource={media} />
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/75 to-slate-950/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/20" />
      <div className="absolute -bottom-32 right-[-8rem] h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl" />

      <div className="container relative z-10 py-16 md:py-24">
        <div className="max-w-3xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300"
          >
            Healthcare education for a changing world
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 text-4xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-5xl md:text-7xl"
          >
            {title}
          </motion.h1>
          {richText && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.55 }}
            >
              <RichText
                className="mb-8 max-w-2xl text-lg leading-8 text-white/75 [&_p]:text-white/75"
                data={richText}
                enableGutter={false}
              />
            </motion.div>
          )}
          {Array.isArray(links) && links.length > 0 && (
            <ul className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {links.map(({ link }, index) => (
                <motion.li
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.08, duration: 0.5 }}
                  key={index}
                >
                  <CMSLink {...link} size="lg" className="w-full sm:w-auto" />
                </motion.li>
              ))}
            </ul>
          )}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.6 }}
            className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/15 pt-6 text-xs font-medium uppercase tracking-[0.14em] text-white/55"
          >
            <span>Practical training</span>
            <span>Bilingual learning</span>
            <span>Career-focused programs</span>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
