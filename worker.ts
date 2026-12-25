import { createRemoteJWKSet, jwtVerify } from 'jose'

const issuer = 'https://christdevtech.cloudflareaccess.com'
const keys = createRemoteJWKSet(new URL('/cdn-cgi/access/certs', issuer))
const previewHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
}

type Env = CloudflareEnv & {
  SDU_REHEARSAL?: string
  SDU_ACCESS_AUD?: string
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
    if (env.SDU_REHEARSAL !== '1') {
      return (await getApp()).fetch(request, env, context)
    }

    const url = new URL(request.url)
    const assertion = request.headers.get('Cf-Access-Jwt-Assertion')
    if (!env.NEXT_PUBLIC_SERVER_URL || url.origin !== env.NEXT_PUBLIC_SERVER_URL || !assertion || !env.SDU_ACCESS_AUD) {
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

    const pathname = url.pathname.replace(/\/+$/, '')
    const readOnly = ['GET', 'HEAD', 'OPTIONS'].includes(request.method)
    const allowedPost =
      request.method === 'POST' &&
      ['/api/users/login', '/api/users/logout', '/api/sdu-rehearsal/smtp'].includes(pathname)
    if (pathname.startsWith('/api/payload-jobs') || (!readOnly && !allowedPost)) return deny(403)

    const original = await (await getApp()).fetch(request, env, context)
    const response = new Response(original.body, original)
    for (const [name, value] of Object.entries(previewHeaders)) response.headers.set(name, value)
    return response
  },
} satisfies ExportedHandler<Env>
