'use client'

import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { CMSLink } from '@/components/Link'
import { motion } from 'framer-motion'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
  },
}

export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  return (
    <section className="container my-16 md:my-24">
      <motion.div
        className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-blue-900 to-slate-950 p-8 text-white shadow-2xl shadow-primary/20 md:flex md:items-center md:justify-between md:gap-12 md:p-12 lg:p-16"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.3 }}
      >
        <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-emerald-400/25 blur-3xl" />
        <motion.div
          className="max-w-[48rem] text-white [&_h2]:text-white [&_h3]:text-white [&_p]:text-white/75"
          variants={itemVariants}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {richText && <RichText className="mb-0" data={richText} enableGutter={false} />}
        </motion.div>
        <motion.div
          className="mt-8 flex shrink-0 flex-col gap-3 sm:flex-row md:mt-0 md:flex-col"
          variants={itemVariants}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {(links || []).map(({ link }, i) => {
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.2,
                  ease: [0.25, 0.46, 0.45, 0.94],
                }}
              >
                <CMSLink
                  size="lg"
                  {...link}
                  className="w-full min-w-48 border-white/30 sm:w-auto"
                />
              </motion.div>
            )
          })}
        </motion.div>
      </motion.div>
    </section>
  )
}
