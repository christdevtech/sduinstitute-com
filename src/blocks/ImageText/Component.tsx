'use client'

import React from 'react'
import { motion } from 'framer-motion'

import type { ImageTextBlock as ImageTextBlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'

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

export const ImageTextBlock: React.FC<ImageTextBlockProps> = ({
  layout = 'imageLeft',
  image,
  title,
  richText,
  links,
}) => {
  const isImageLeft = layout === 'imageLeft'

  return (
    <section className="w-full border-y border-border/60 bg-muted/55 py-16 md:py-24">
      <div className="container">
        <motion.div
          className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.3 }}
        >
          {/* Image Section */}
          <motion.div
            className={`${isImageLeft ? 'lg:order-1' : 'lg:order-2'} relative`}
            variants={itemVariants}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {image && typeof image === 'object' && (
              <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-primary/15">
                <Media resource={image} className="w-full h-auto object-cover" htmlElement="div" />
              </div>
            )}
          </motion.div>

          {/* Content Section */}
          <motion.div
            className={`${
              isImageLeft ? 'lg:order-2 lg:text-left' : 'lg:order-1 lg:text-right'
            } flex flex-col justify-center space-y-3 lg:space-y-5`}
            variants={itemVariants}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {/* Title */}
            {title && (
              <motion.h2
                className="text-3xl font-semibold leading-tight tracking-tight text-foreground md:text-5xl"
                variants={itemVariants}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                {title}
              </motion.h2>
            )}

            {/* Rich Text Content */}
            {richText && (
              <motion.div
                className="prose prose-lg max-w-none text-foreground"
                variants={itemVariants}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <RichText data={richText} enableGutter={false} />
              </motion.div>
            )}

            {/* Links */}
            {links && links.length > 0 && (
              <motion.div
                className={`flex flex-wrap gap-4 ${isImageLeft ? 'justify-start' : 'lg:justify-end'}`}
                variants={itemVariants}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                {links.map(({ link }, i) => {
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: false, amount: 0.3 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.5 + i * 0.1,
                        ease: [0.25, 0.46, 0.45, 0.94],
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <CMSLink size="lg" {...link} />
                    </motion.div>
                  )
                })}
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
