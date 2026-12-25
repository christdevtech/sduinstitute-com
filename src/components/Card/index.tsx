'use client'
import { cn } from '@/utilities/ui'
import useClickableCard from '@/utilities/useClickableCard'
import Link from 'next/link'
import React, { Fragment } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, FileText } from 'lucide-react'

import type { Post } from '@/payload-types'

import { Media } from '@/components/Media'

export type CardPostData = Pick<Post, 'slug' | 'categories' | 'meta' | 'title'>
export type CardRelation =
  | 'academic-programs'
  | 'departments'
  | 'events'
  | 'pages'
  | 'posts'
  | 'staff'

export const Card: React.FC<{
  alignItems?: 'center'
  className?: string
  doc?: CardPostData
  relationTo?: CardRelation
  showCategories?: boolean
  title?: string
}> = (props) => {
  const { card, link } = useClickableCard({})
  const { className, doc, relationTo, showCategories, title: titleFromProps } = props

  const { slug, categories, meta, title } = doc || {}
  const { description, image: metaImage } = meta || {}

  const hasCategories = categories && Array.isArray(categories) && categories.length > 0
  const titleToUse = titleFromProps || title
  const sanitizedDescription = description?.replace(/\s/g, ' ') // replace non-breaking space with white space
  const href =
    relationTo === 'pages'
      ? slug === 'home'
        ? '/'
        : `/${slug}`
      : `/${relationTo || 'posts'}/${slug}`

  return (
    <motion.article
      className={cn(
        'group h-full overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition-shadow hover:cursor-pointer hover:shadow-xl hover:shadow-primary/10',
        className,
      )}
      ref={card.ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -4 }}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-primary/10 to-emerald-500/10">
        {!metaImage && (
          <div className="flex h-full items-center justify-center text-primary/35">
            <FileText className="h-12 w-12" aria-hidden="true" />
          </div>
        )}
        {metaImage && typeof metaImage !== 'string' && (
          <Media
            resource={metaImage}
            fill
            imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <div className="p-6 md:p-7">
        {showCategories && hasCategories && (
          <div className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {showCategories && hasCategories && (
              <div>
                {categories?.map((category, index) => {
                  if (typeof category === 'object') {
                    const { title: titleFromCategory } = category

                    const categoryTitle = titleFromCategory || 'Untitled category'

                    const isLast = index === categories.length - 1

                    return (
                      <span key={index}>
                        {categoryTitle}
                        {!isLast && <Fragment>, &nbsp;</Fragment>}
                      </span>
                    )
                  }

                  return null
                })}
              </div>
            )}
          </div>
        )}
        {titleToUse && (
          <div>
            <h3 className="text-xl font-semibold tracking-tight">
              <Link
                className="transition-colors group-hover:text-primary"
                href={href}
                ref={link.ref}
              >
                {titleToUse}
              </Link>
            </h3>
          </div>
        )}
        {description && (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
            {sanitizedDescription}
          </p>
        )}
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">
          Explore{' '}
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </motion.article>
  )
}
