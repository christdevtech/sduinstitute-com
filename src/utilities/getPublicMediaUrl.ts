import type { Media } from '@/payload-types'

const site = 'https://sduinstitute.com'
const publicHost = 'https://media.sduinstitute.com'
const publicPrefix = 'payload-cms/sdu-media'
const acceptedPrefixes = new Set([publicPrefix, 'sdu-media'])
const sizeNames = ['thumbnail', 'small', 'medium', 'large', 'xlarge'] as const

type MediaFile = {
  filename?: string | null
  url?: string | null
  width?: number | null
  height?: number | null
  filesize?: number | null
}

export function getPublicMediaUrl(value?: string | null, version?: string | null): string | undefined {
  if (!value) return

  try {
    const source = new URL(value, site)
    let filename: string | undefined
    if (source.origin === publicHost && source.pathname.startsWith('/' + publicPrefix + '/')) {
      filename = source.pathname.slice(publicPrefix.length + 2)
    } else if (source.origin === site || source.origin === 'https://www.sduinstitute.com') {
      const prefix = source.searchParams.get('prefix')
      if (prefix && !acceptedPrefixes.has(prefix)) return
      filename = /^\/api\/media\/file\/([^/]+)$/.exec(source.pathname)?.[1]
    }
    if (!filename || source.username || source.password || source.hash) return
    if ([...source.searchParams.keys()].some((key) => !['prefix', 'v', 't'].includes(key))) return

    const key = decodeURIComponent(filename)
    if (/[/\\]/.test(key) || !/\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(key)) return

    const target = new URL('/' + publicPrefix + '/' + encodeURIComponent(key), publicHost)
    const cacheTag = version || source.searchParams.get('v') || source.searchParams.get('t')
    if (cacheTag) target.searchParams.set('v', cacheTag)
    return target.href
  } catch {
    return undefined
  }
}

export function getPublicResponsiveImage(media: Media) {
  const original = getPublicMediaUrl(media.url, media.updatedAt)
  const candidates = new Map<number, string>()

  function add(file: MediaFile, url: string | undefined) {
    if (!url || !file.width || !Number.isInteger(file.width) || file.width < 1) return
    if (!candidates.has(file.width)) candidates.set(file.width, url)
  }

  add(media, original)
  for (const name of sizeNames) {
    const variant = media.sizes?.[name]
    if (!variant?.width || !variant.height || !variant.url) continue
    if (media.width && media.height) {
      const aspectDelta = Math.abs((variant.width / variant.height) / (media.width / media.height) - 1)
      if (variant.width > media.width || aspectDelta > 0.03) continue
    }
    if (original && media.filesize && variant.filesize && variant.filesize >= media.filesize) continue
    add(variant, getPublicMediaUrl(variant.url, media.updatedAt))
  }

  const widths = [...candidates].sort(([a], [b]) => a - b)
  const src = original ?? widths.at(-1)?.[1]
  if (!src) return

  return {
    src,
    srcSet: widths.length > 1 ? widths.map(([width, url]) => url + ' ' + width + 'w').join(', ') : undefined,
  }
}
