import React from 'react'
import Link from 'next/link'
import { Media } from '@/components/Media'
import type { AcademicProgram } from '@/payload-types'
import { ArrowUpRight, Clock3 } from 'lucide-react'
import { extractTextFromRichText } from '@/utilities/extractTextFromRichText'

interface AcademicProgramCardProps {
  program: Pick<
    AcademicProgram,
    | 'curriculumOverview'
    | 'department'
    | 'duration'
    | 'featuredImage'
    | 'id'
    | 'programType'
    | 'slug'
    | 'specialties'
    | 'title'
    | 'tuitionFees'
  >
}

export const AcademicProgramCard: React.FC<AcademicProgramCardProps> = ({ program }) => {
  const {
    title,
    slug,
    programType,
    department,
    duration,
    featuredImage,
    curriculumOverview,
    specialties,
    tuitionFees,
  } = program

  const programTypeLabels: Record<string, string> = {
    Basic: 'Basic Program',
    HND: 'Higher National Diploma (HND)',
    'Degree-TopUp': 'Degree - Top-up',
    'Degree-Direct': 'Degree - Direct Entry',
    Masters: 'Masters',
    PhD: 'PhD',
  }
  const curriculumExcerpt = curriculumOverview
    ? extractTextFromRichText(curriculumOverview).slice(0, 150)
    : ''

  return (
    <Link href={`/academic-programs/${slug}`} className="group block h-full">
      <article className="h-full overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
        {/* Featured Image */}
        {featuredImage && typeof featuredImage === 'object' && (
          <div className="aspect-[16/10] overflow-hidden">
            <Media
              resource={featuredImage}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}

        <div className="p-6 md:p-7">
          {/* Program Type Badge */}
          <div className="mb-3">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
              {programTypeLabels[programType] || programType}
            </span>
          </div>

          {/* Title */}
          <h3 className="mb-2 text-xl font-semibold tracking-tight transition-colors group-hover:text-primary">
            {title}
          </h3>

          {/* Department */}
          {department && typeof department === 'object' && (
            <p className="text-sm text-muted-foreground mb-2">{department.title}</p>
          )}

          {/* Duration */}
          <p className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Clock3 className="h-4 w-4" />
            {duration}
          </p>

          {/* Specialties for Masters/PhD programs */}
          {specialties &&
            specialties.length > 0 &&
            (programType === 'Masters' || programType === 'PhD') && (
              <div className="mb-4">
                <p className="text-sm font-medium mb-2">Specialties:</p>
                <div className="flex flex-wrap gap-1">
                  {specialties.slice(0, 3).map((specialty, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200"
                    >
                      {specialty.specialty}
                    </span>
                  ))}
                  {specialties.length > 3 && (
                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-50 text-gray-600 border border-gray-200">
                      +{specialties.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}

          {/* Curriculum Overview (excerpt) */}
          {curriculumOverview && (
            <div className="text-sm text-muted-foreground mb-4 line-clamp-3">
              {curriculumExcerpt
                ? `${curriculumExcerpt}${curriculumExcerpt.length === 150 ? '…' : ''}`
                : "Learn more about this program's curriculum and structure."}
            </div>
          )}

          {/* Tuition Fees */}
          {tuitionFees && (tuitionFees.local || tuitionFees.international) && (
            <div className="border-t border-border pt-4">
              <p className="text-sm font-medium mb-1">Tuition Fees:</p>
              {tuitionFees.local && (
                <p className="text-sm text-muted-foreground">Local: {tuitionFees.local}</p>
              )}
              {tuitionFees.international && (
                <p className="text-sm text-muted-foreground">
                  International: {tuitionFees.international}
                </p>
              )}
            </div>
          )}

          {/* Call to Action */}
          <div className="mt-5 border-t border-border pt-5">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
              Explore program{' '}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
