import { getClientSideURL } from '@/utilities/getURL'

/**
 * Processes media resource URL to ensure proper formatting
 * @param url The original URL from the resource
 * @param cacheTag Optional cache tag to append to the URL
 * @returns Properly formatted URL with cache tag if provided
 */
export const getMediaUrl = (url: string | null | undefined, cacheTag?: string | null): string => {
  if (!url) return ''

  const baseUrl = /^https?:\/\//.test(url) ? '' : getClientSideURL()
  if (!cacheTag) return `${baseUrl}${url}`

  const fragmentIndex = url.indexOf('#')
  const path = fragmentIndex === -1 ? url : url.slice(0, fragmentIndex)
  const fragment = fragmentIndex === -1 ? '' : url.slice(fragmentIndex)
  const separator = path.includes('?') ? '&' : '?'
  return `${baseUrl}${path}${separator}v=${encodeURIComponent(cacheTag)}${fragment}`
}
