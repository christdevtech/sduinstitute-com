import type { Staff } from '@/payload-types'

import { ArrowUpRight, Mail, MapPin, UserRound } from 'lucide-react'
import Link from 'next/link'

import { Media } from '@/components/Media'

export const StaffProfileCard = ({ staff }: { staff: Staff }) => (
  <article className="group overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
    <Link href={`/staff/${staff.slug}`} className="block">
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-primary/10 to-emerald-500/10">
        {staff.profileImage && typeof staff.profileImage === 'object' ? (
          <Media
            resource={staff.profileImage}
            fill
            imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <UserRound className="h-16 w-16 text-primary/35" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight transition-colors group-hover:text-primary">
              {staff.fullName}
            </h2>
            {staff.position && (
              <p className="mt-1 text-sm text-muted-foreground">{staff.position}</p>
            )}
          </div>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        </div>
        {staff.department && typeof staff.department === 'object' && (
          <p className="mt-4 inline-flex rounded-full bg-primary/8 px-3 py-1 text-xs font-medium text-primary">
            {staff.department.title}
          </p>
        )}
        <div className="mt-5 space-y-2 text-sm text-muted-foreground">
          {staff.contactInfo?.email && (
            <span className="flex items-center gap-2">
              <Mail className="h-4 w-4" aria-hidden="true" /> {staff.contactInfo.email}
            </span>
          )}
          {staff.contactInfo?.office && (
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4" aria-hidden="true" /> {staff.contactInfo.office}
            </span>
          )}
        </div>
      </div>
    </Link>
  </article>
)
