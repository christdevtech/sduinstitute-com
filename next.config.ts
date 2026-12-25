import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import redirects from './redirects.js'

const imageSources = [
  process.env.NEXT_PUBLIC_SERVER_URL,
  'https://www.sduinstitute.com',
  'https://sduinstitute.com',
  'https://pub-3de1a3c9ce604e4e8f0b2a82ae3862f3.r2.dev',
  process.env.R2_SUBDOMAIN,
].filter((value): value is string => Boolean(value))

const nextConfig: NextConfig = {
  redirects,
  reactStrictMode: true,
  images: {
    localPatterns: [{ pathname: '/**' }],
    remotePatterns: imageSources.map((value) => new URL('/**', value)),
    qualities: [75, 85],
  },
  // Packages with Cloudflare Workers (workerd) specific code
  // Read more: https://opennext.js.org/cloudflare/howtos/workerd
  serverExternalPackages: ['jose', 'pg-cloudflare'],

  // Your Next.js config here
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
