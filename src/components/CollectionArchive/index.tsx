'use client'

import { cn } from '@/utilities/ui'
import React from 'react'
import { motion } from 'framer-motion'

import { Card, type CardPostData, type CardRelation } from '@/components/Card'

export type Props = {
  posts: Array<CardPostData & { relationTo?: CardRelation }>
}

export const CollectionArchive: React.FC<Props> = (props) => {
  const { posts } = props

  return (
    <div className={cn('container')}>
      <div>
        <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-12 gap-y-4 gap-x-4 lg:gap-y-8 lg:gap-x-8 xl:gap-x-8">
          {posts?.map((result, index) => {
            if (typeof result === 'object' && result !== null) {
              return (
                <motion.div
                  className="col-span-4"
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card
                    className="h-full"
                    doc={result}
                    relationTo={result.relationTo || 'posts'}
                    showCategories
                  />
                </motion.div>
              )
            }

            return null
          })}
        </div>
      </div>
    </div>
  )
}
