'use client'

import React from 'react'

import type { Header as HeaderType } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import Link from 'next/link'
import { SearchIcon } from 'lucide-react'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'

export const HeaderNav: React.FC<{ data: HeaderType }> = ({ data }) => {
  const navItems = data?.navItems || []
  const buttons = (data?.buttons || []).filter(({ link }) =>
    link.type === 'custom'
      ? Boolean(link.url)
      : typeof link.reference?.value === 'object' && Boolean(link.reference.value?.slug),
  )

  return (
    <nav className="flex items-center gap-1 xl:gap-2" aria-label="Primary navigation">
      {navItems.map(({ link }, i) => {
        return (
          <div key={i} className="rounded-lg px-1">
            <CMSLink
              {...link}
              appearance="link"
              className="rounded-lg px-2.5 py-2 text-sm font-medium text-foreground no-underline transition-colors hover:bg-accent hover:text-primary xl:text-[0.95rem]"
            />
          </div>
        )
      })}
      {buttons.length > 0 ? (
        buttons.map(({ link }, i) => (
          <CMSLink key={i} {...link} className="ml-2 rounded-xl px-5 shadow-sm" />
        ))
      ) : (
        <CMSLink
          type="custom"
          url="/apply"
          label="Apply now"
          appearance="default"
          className="ml-2 rounded-xl px-5 shadow-sm"
        />
      )}
      <Link className="rounded-xl p-2.5 transition-colors hover:bg-accent" href="/search">
        <span className="sr-only">Search</span>
        <SearchIcon className="w-5 text-primary" />
      </Link>
      <ThemeSelector />
    </nav>
  )
}
