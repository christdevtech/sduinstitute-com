import type { Metadata } from 'next'

import type { Media, Page, Post, Config, AcademicProgram, Department } from '../payload-types'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()

  let url = new URL('/website-template-OG.webp', serverUrl).toString()

  if (image && typeof image === 'object' && 'url' in image) {
    const imageURL = image.sizes?.og?.url || image.url

    if (imageURL) url = new URL(imageURL, serverUrl).toString()
  }

  return url
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | Partial<AcademicProgram> | Partial<Department> | null
  path?: string
}): Promise<Metadata> => {
  const { doc, path } = args

  const ogImage = getImageURL(doc?.meta?.image)

  const title = doc?.meta?.title ? doc?.meta?.title : 'St. David University Institute'
  const slug = Array.isArray(doc?.slug) ? doc.slug.join('/') : doc?.slug
  const routePath = path || (!slug || slug === 'home' ? '/' : `/${slug}`)

  return {
    alternates: {
      canonical: routePath,
    },
    description: doc?.meta?.description,
    openGraph: mergeOpenGraph({
      description: doc?.meta?.description || '',
      images: ogImage
        ? [
            {
              url: ogImage,
            },
          ]
        : [
            {
              url: process.env.NEXT_PUBLIC_SERVER_URL + '/website-template-OG.webp',
            },
          ],
      title,
      url: new URL(routePath, getServerSideURL()).toString(),
    }),
    title,
    twitter: {
      card: 'summary_large_image',
      description: doc?.meta?.description || undefined,
      images: [ogImage],
      title,
    },
  }
}
