import { createRemoteJWKSet, jwtVerify } from 'jose'
import { scheduledPublishingPath } from './src/jobs/runScheduledPublishing'

const issuer = 'https://christdevtech.cloudflareaccess.com'
const keys = createRemoteJWKSet(new URL('/cdn-cgi/access/certs', issuer))
const previewHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
}

type Env = CloudflareEnv & {
  CRON_SECRET?: string
  SDU_REHEARSAL?: string
  SDU_ACCESS_AUD?: string
  SDU_PROTECTED_ORIGIN?: string
  SDU_PUBLIC_ORIGIN?: string
  SDU_PUBLIC_ALIAS?: string
  SDU_PUBLIC_WRITES?: string
  NEXT_PUBLIC_SERVER_URL?: string
}

async function getApp() {
  // @ts-ignore OpenNext generates this entry point during the build.
  return (await import('./.open-next/worker.js')).default
}

function deny(status: number) {
  return new Response(null, { status, headers: previewHeaders })
}

export default {
  async fetch(request, env, context) {
    const url = new URL(request.url)
    const readOnly = ['GET', 'HEAD', 'OPTIONS'].includes(request.method)
    const pathname = url.pathname.replace(/\/+$/, '')
    if (pathname === '/api' + scheduledPublishingPath) return deny(403)
    if (env.SDU_PUBLIC_ORIGIN && url.origin === env.SDU_PUBLIC_ALIAS) {
      const destination = new URL(env.SDU_PUBLIC_ORIGIN)
      destination.pathname = url.pathname
      destination.search = url.search
      return Response.redirect(destination, 301)
    }
    if (url.origin === env.SDU_PUBLIC_ORIGIN) {
      const headers = { 'X-SDU-Platform': 'cloudflare' }
      if (pathname.startsWith('/api/payload-jobs')) return new Response(null, { status: 403, headers })
      if (!readOnly && env.SDU_PUBLIC_WRITES !== '1') {
        return new Response('SDU writes are temporarily paused. Please try again shortly.', {
          status: 503,
          headers: { ...headers, 'Cache-Control': 'no-store', 'Retry-After': '60' },
        })
      }
      const original = await (await getApp()).fetch(request, env, context)
      const response = new Response(original.body, original)
      response.headers.set('X-SDU-Platform', headers['X-SDU-Platform'])
      return response
    }

    const assertion = request.headers.get('Cf-Access-Jwt-Assertion')
    const protectedOrigin = env.SDU_PROTECTED_ORIGIN || env.NEXT_PUBLIC_SERVER_URL
    if (!protectedOrigin || url.origin !== protectedOrigin || !assertion || !env.SDU_ACCESS_AUD) {
      return deny(403)
    }
    try {
      await jwtVerify(assertion, keys, {
        issuer,
        audience: env.SDU_ACCESS_AUD,
        requiredClaims: ['exp', 'iat', 'aud', 'iss'],
      })
    } catch {
      return deny(403)
    }

    const isLoginOrLogout = pathname === '/api/users/login' || pathname === '/api/users/logout'
    const isRehearsalProbe = env.SDU_REHEARSAL === '1' && pathname === '/api/sdu-rehearsal/smtp'
    const allowedPost =
      request.method === 'POST' && (isLoginOrLogout || isRehearsalProbe)
    if (pathname.startsWith('/api/payload-jobs') || (!readOnly && !allowedPost)) return deny(403)

    const original = await (await getApp()).fetch(request, env, context)
    const response = new Response(original.body, original)
    for (const [name, value] of Object.entries(previewHeaders)) response.headers.set(name, value)
    return response
  },
  async scheduled(_event, env, context) {
    if (env.SDU_PUBLIC_WRITES !== '1' || !env.CRON_SECRET || !env.NEXT_PUBLIC_SERVER_URL) return
    const url = new URL('/api' + scheduledPublishingPath, env.NEXT_PUBLIC_SERVER_URL)
    const response = await (await getApp()).fetch(new Request(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.CRON_SECRET}` },
    }), env, context)
    await response.body?.cancel()
    if (response.status !== 204) throw new Error(`SDU scheduled publishing returned ${response.status}`)
  },
} satisfies ExportedHandler<Env>
