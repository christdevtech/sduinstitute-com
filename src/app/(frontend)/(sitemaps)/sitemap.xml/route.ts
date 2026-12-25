import { getServerSideSitemapIndex } from 'next-sitemap'

import { getServerSideURL } from '@/utilities/getURL'

export async function GET() {
  const origin = getServerSideURL().replace(/\/$/, '')
  return getServerSideSitemapIndex([
    `${origin}/pages-sitemap.xml`,
    `${origin}/posts-sitemap.xml`,
  ])
}
