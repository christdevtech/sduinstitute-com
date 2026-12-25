import clsx from 'clsx'
import React from 'react'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}

export const Logo = (props: Props) => {
  const { loading: loadingFromProps, priority: priorityFromProps, className } = props

  const loading = loadingFromProps || 'lazy'
  const priority = priorityFromProps || 'low'

  return (
    <span className={clsx('inline-flex items-center gap-3', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt=""
        aria-hidden="true"
        width={48}
        height={48}
        loading={loading}
        fetchPriority={priority}
        decoding="async"
        className="h-11 w-11 rounded-full bg-white object-cover ring-2 ring-white/70"
        src="/logo.jpg"
      />
      <span className="hidden min-w-0 sm:block">
        <span className="block text-[0.92rem] font-semibold leading-tight tracking-tight">
          St. David University Institute
        </span>
        <span className="mt-0.5 block text-[0.65rem] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Health Sciences
        </span>
      </span>
    </span>
  )
}
