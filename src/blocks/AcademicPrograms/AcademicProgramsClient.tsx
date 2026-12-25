'use client'

import type { AcademicProgram, Department } from '@/payload-types'

import React, { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Media } from '@/components/Media'
import Link from 'next/link'
import { ArrowUpRight, Clock3, Search } from 'lucide-react'

type ProgramCardProps = {
  program: AcademicProgram
  showApplicationCTA: boolean
}

const ProgramCard: React.FC<ProgramCardProps> = ({ program, showApplicationCTA }) => {
  const {
    title,
    slug,
    programType,
    department,
    duration,
    featuredImage,
    entryRequirements,
    specialties,
  } = program
  const departmentName = typeof department === 'object' ? department.title : ''

  return (
    <motion.article
      className="group h-full overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition-all hover:shadow-xl hover:shadow-primary/10"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        {featuredImage && typeof featuredImage === 'object' ? (
          <Media
            resource={featuredImage}
            size="33vw"
            imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="bg-muted flex items-center justify-center h-full">
            <span className="text-muted-foreground">No image</span>
          </div>
        )}
      </div>
      <div className="p-6 md:p-7">
        <div className="mb-2">
          <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {programType}
          </span>
          {departmentName && (
            <span className="ml-2 inline-flex rounded-full bg-secondary/50 px-3 py-1 text-xs font-medium text-secondary-foreground">
              {departmentName}
            </span>
          )}
        </div>

        <h3 className="mb-2 line-clamp-2 text-xl font-semibold tracking-tight">
          <Link
            href={`/academic-programs/${slug}`}
            className="hover:text-primary transition-colors"
          >
            {title}
          </Link>
        </h3>

        <div className="mb-5 text-sm text-muted-foreground">
          <p className="mb-3 flex items-center gap-2">
            <Clock3 className="h-4 w-4" aria-hidden="true" /> {duration}
          </p>

          {/* Specialties for Masters/PhD programs */}
          {specialties &&
            specialties.length > 0 &&
            (programType === 'Masters' || programType === 'PhD') && (
              <div className="mb-3">
                <p className="mb-1">
                  <strong>Specialties:</strong>
                </p>
                <div className="flex flex-wrap gap-1">
                  {specialties.slice(0, 2).map((specialty, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center rounded-full border border-primary/15 bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary"
                    >
                      {specialty.specialty}
                    </span>
                  ))}
                  {specialties.length > 2 && (
                    <span className="inline-flex items-center rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
                      +{specialties.length - 2} more
                    </span>
                  )}
                </div>
              </div>
            )}

          {entryRequirements && entryRequirements.length > 0 && (
            <div className="line-clamp-3">
              <strong>Entry Requirements:</strong>
              <ul className="mt-1 text-xs list-disc list-inside space-y-0.5">
                {entryRequirements.slice(0, 3).map((requirement, index) => (
                  <li key={index}>{requirement.requirement}</li>
                ))}
                {entryRequirements.length > 3 && <li>...</li>}
              </ul>
            </div>
          )}
        </div>

        <div className="flex gap-2 border-t border-border/70 pt-5">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href={`/academic-programs/${slug}`}>
              Explore <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
          {showApplicationCTA && (
            <Button asChild size="sm" className="flex-1">
              <Link href={`/apply?program=${encodeURIComponent(slug || '')}`}>Apply now</Link>
            </Button>
          )}
        </div>
      </div>
    </motion.article>
  )
}

type FilterProps = {
  departments: Department[]
  selectedDepartment: string
  selectedProgramType: string
  searchTerm: string
  onDepartmentChange: (value: string) => void
  onProgramTypeChange: (value: string) => void
  onSearchChange: (value: string) => void
}

const Filters: React.FC<FilterProps> = ({
  departments,
  selectedDepartment,
  selectedProgramType,
  searchTerm,
  onDepartmentChange,
  onProgramTypeChange,
  onSearchChange,
}) => {
  const programTypes = ['Basic', 'HND', 'Degree-TopUp', 'Degree-Direct', 'Masters', 'PhD']

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.3 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="surface-card mb-8 p-5 md:p-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <label htmlFor="search" className="block text-sm font-medium mb-2">
            Search Programs
          </label>
          <Search
            className="pointer-events-none absolute bottom-3.5 left-4 h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id="search"
            type="text"
            placeholder="Search by program name..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-12 w-full rounded-xl border border-input bg-background pl-11 pr-4 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
        </div>

        <div>
          <label htmlFor="department" className="block text-sm font-medium mb-2">
            Department
          </label>
          <select
            id="department"
            value={selectedDepartment}
            onChange={(e) => onDepartmentChange(e.target.value)}
            className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="programType" className="block text-sm font-medium mb-2">
            Program Type
          </label>
          <select
            id="programType"
            value={selectedProgramType}
            onChange={(e) => onProgramTypeChange(e.target.value)}
            className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          >
            <option value="">All Types</option>
            {programTypes.map((type) => (
              <option key={type} value={type}>
                {type === 'HND'
                  ? 'Higher National Diploma (HND)'
                  : type === 'Degree-TopUp'
                    ? 'Degree - Top-up'
                    : type === 'Degree-Direct'
                      ? 'Degree - Direct Entry'
                      : type}
              </option>
            ))}
          </select>
        </div>
      </div>
    </motion.div>
  )
}

// Client component for filtering and search
export const AcademicProgramsClient: React.FC<{
  initialPrograms: AcademicProgram[]
  departments: Department[]
  showFilters: boolean
  showSearch: boolean
  showApplicationCTA: boolean
  itemsPerPage: number
}> = ({
  initialPrograms,
  departments,
  showFilters,
  showSearch,
  showApplicationCTA,
  itemsPerPage,
}) => {
  const [programs] = useState<AcademicProgram[]>(initialPrograms)
  const [selectedDepartment, setSelectedDepartment] = useState('')
  const [selectedProgramType, setSelectedProgramType] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // Filter programs based on current filters
  const filteredPrograms = useMemo(() => {
    return programs.filter((program) => {
      const matchesSearch =
        !searchTerm || program.title?.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesDepartment =
        !selectedDepartment ||
        (typeof program.department === 'object' && program.department.id === selectedDepartment)

      const matchesType = !selectedProgramType || program.programType === selectedProgramType

      return matchesSearch && matchesDepartment && matchesType
    })
  }, [programs, searchTerm, selectedDepartment, selectedProgramType])

  // Pagination
  const totalPages = Math.ceil(filteredPrograms.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedPrograms = filteredPrograms.slice(startIndex, startIndex + itemsPerPage)

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, selectedDepartment, selectedProgramType])

  return (
    <>
      {(showFilters || showSearch) && (
        <Filters
          departments={departments}
          selectedDepartment={selectedDepartment}
          selectedProgramType={selectedProgramType}
          searchTerm={searchTerm}
          onDepartmentChange={setSelectedDepartment}
          onProgramTypeChange={setSelectedProgramType}
          onSearchChange={setSearchTerm}
        />
      )}

      {/* Results count */}
      <div className="mb-6">
        <p className="text-sm text-muted-foreground">
          Showing {paginatedPrograms.length} of {filteredPrograms.length} programs
        </p>
      </div>

      {/* Programs grid */}
      {paginatedPrograms.length > 0 ? (
        <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {paginatedPrograms.map((program, index) => (
            <motion.div
              key={program.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <ProgramCard program={program} showApplicationCTA={showApplicationCTA} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No programs found matching your criteria.</p>
          <Button
            onClick={() => {
              setSearchTerm('')
              setSelectedDepartment('')
              setSelectedProgramType('')
            }}
            variant="outline"
          >
            Clear Filters
          </Button>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            variant="outline"
            size="sm"
          >
            Previous
          </Button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <Button
              key={page}
              onClick={() => setCurrentPage(page)}
              variant={currentPage === page ? 'default' : 'outline'}
              size="sm"
            >
              {page}
            </Button>
          ))}

          <Button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            variant="outline"
            size="sm"
          >
            Next
          </Button>
        </div>
      )}
    </>
  )
}
