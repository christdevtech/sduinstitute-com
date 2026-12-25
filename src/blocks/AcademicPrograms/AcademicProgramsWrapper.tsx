'use client'

import React from 'react'
import { motion } from 'framer-motion'
import type { AcademicProgram, Department } from '@/payload-types'
import { AcademicProgramsClient } from './AcademicProgramsClient'

interface AcademicProgramsWrapperProps {
  id?: string
  initialPrograms: AcademicProgram[]
  departments: Department[]
  showFilters: boolean
  showSearch: boolean
  showApplicationCTA: boolean
  itemsPerPage: number
}

export const AcademicProgramsWrapper: React.FC<AcademicProgramsWrapperProps> = ({
  id,
  initialPrograms,
  departments,
  showFilters,
  showSearch,
  showApplicationCTA,
  itemsPerPage,
}) => {
  return (
    <section className="container my-20 md:my-28" id={`block-${id}`}>
      <motion.div
        className="mb-10 max-w-3xl"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <p className="eyebrow">Find your path</p>
        <h2 className="section-heading mt-3">Academic programs</h2>
        <p className="mt-4 text-lg leading-8 text-muted-foreground">
          Explore our comprehensive range of academic programs designed to prepare you for success.
        </p>
      </motion.div>

      <div>
        <AcademicProgramsClient
          initialPrograms={initialPrograms}
          departments={departments}
          showFilters={showFilters}
          showSearch={showSearch}
          showApplicationCTA={showApplicationCTA}
          itemsPerPage={itemsPerPage}
        />
      </div>
    </section>
  )
}
