import clsx from 'clsx'
import React from 'react'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
  title?: string
  subtitle?: string
  imageSrc?: string
  imageAlt?: string
  showImage?: boolean
}

export const Logo = (props: Props) => {
  const {
    loading: loadingFromProps, priority: priorityFromProps, className,
    title = 'St. David University Institute', subtitle = 'Health Sciences',
    imageSrc = '/logo.jpg', imageAlt = '', showImage = true,
  } = props

  const loading = loadingFromProps || 'lazy'
  const priority = priorityFromProps || 'low'

  return (
    <span className={clsx('inline-flex items-center gap-3', className)}>
      {showImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={imageAlt}
          aria-hidden={imageAlt ? undefined : true}
          width={48}
          height={48}
          loading={loading}
          fetchPriority={priority}
          decoding="async"
          className="h-11 w-11 rounded-full bg-white object-cover ring-2 ring-white/70"
          src={imageSrc}
        />
      )}
      <span className={clsx('min-w-0', showImage && 'hidden sm:block')}>
        <span className="block text-[0.92rem] font-semibold leading-tight tracking-tight">
          {title}
        </span>
        <span className="mt-0.5 block text-[0.65rem] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {subtitle}
        </span>
      </span>
    </span>
  )
}
