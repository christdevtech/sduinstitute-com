import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const accessOrigin = 'https://christdevtech.cloudflareaccess.com'
const [privateDirectory, evidenceDirectory, mode] = process.argv.slice(2)
assert.ok(privateDirectory && evidenceDirectory && (mode === 'site' || mode === 'smtp' || mode === 'candidate'))
const origin = mode === 'candidate'
  ? 'https://sduinstitute-cloudflare.michaelbellah5.workers.dev'
  : 'https://sduinstitute-rehearsal.michaelbellah5.workers.dev'

const directory = privateDirectory
const access = JSON.parse(await readFile(join(directory, 'access.json'), 'utf8')) as {
  clientId: string
  clientSecret: string
}
assert.ok(access.clientId && access.clientSecret)

async function request(path: string, options: RequestInit = {}, authenticate = true) {
  const url = new URL(path, origin)
  assert.equal(url.origin, origin, 'Only send the verifier credentials to the SDU preview')
  const headers = new Headers(options.headers)
  if (authenticate) {
    headers.set('CF-Access-Client-Id', access.clientId)
    headers.set('CF-Access-Client-Secret', access.clientSecret)
  }
  return fetch(url, { ...options, headers, redirect: 'manual', signal: AbortSignal.timeout(45_000) })
}

async function verifySite(evidence: string) {
  const privatePaths = ['/', '/admin', '/api/users', '/api/form-submissions', '/api/media', '/favicon.ico', '/sitemap.xml', '/next/preview']
  for (const path of privatePaths) {
    const response = await request(path, {}, false)
    assert.equal(response.status, 302, `Anonymous Access challenge on ${path}`)
    assert.equal(new URL(response.headers.get('location') ?? origin).origin, accessOrigin)
    await response.body?.cancel()
  }
  console.log(`Cloudflare Access challenged all ${privatePaths.length} anonymous probes`)

  const publicPaths = ['/', '/academic-programs', '/departments', '/staff', '/events', '/apply', '/posts', '/search', '/sitemap.xml', '/pages-sitemap.xml', '/favicon.ico']
  for (const path of publicPaths) {
    const response = await request(path)
    assert.equal(response.status, 200, `Authorized preview route ${path}`)
    assert.match(response.headers.get('X-Robots-Tag') ?? '', /noindex/)
    if (path === '/') assert.match(await response.text(), /St. David University Institute/i)
    else await response.body?.cancel()
  }
  const programs = await request('/api/academic-programs?limit=1&depth=1')
  assert.equal(programs.status, 200)
  const catalog = await programs.json() as { totalDocs: number; docs: { department?: { id?: string } }[] }
  assert.equal(catalog.totalDocs, 24)
  assert.ok(catalog.docs[0]?.department?.id)
  assert.equal((await request('/api/users')).status, 403)
  assert.equal((await request('/api/form-submissions')).status, 403)
  assert.equal((await request('/api/payload-jobs/run')).status, 403)
  assert.equal((await request('/api/form-submissions', { method: 'POST' })).status, 403)
  assert.equal((await request('/next/preview')).status, 403)
  if (mode === 'candidate') {
    assert.equal((await request('/api/sdu-rehearsal/smtp', { method: 'POST' })).status, 403)
  }

  const manifestFilename = mode === 'candidate' ? 'media-reconciliation.json' : 'media-copy.json'
  const manifest = JSON.parse(await readFile(join(evidence, manifestFilename), 'utf8')) as {
    verified: { key: string; sha256: string; size: number; contentType: string }[]
  }
  const image = manifest.verified.filter((item) => item.contentType === 'image/jpeg')
    .sort((left, right) => left.size - right.size)[0]
  assert.ok(image)
  const filename = encodeURIComponent(image.key.split('/').at(-1)!)
  const media = await request(`/api/media/file/${filename}?prefix=sdu-media`)
  assert.equal(media.status, 200)
  assert.match(media.headers.get('content-type') ?? '', /^image\/jpeg\b/)
  assert.equal(createHash('sha256').update(new Uint8Array(await media.arrayBuffer())).digest('hex'), image.sha256)
  console.log(`Verified ${publicPaths.length} authorized routes, catalog relations, protected writes and an exact R2 image`)

  if (mode === 'candidate') return

  const fixture = JSON.parse(await readFile(join(directory, 'cms.json'), 'utf8')) as {
    id: string
    email: string
    password: string
  }
  const login = await request('/api/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: fixture.email, password: fixture.password }),
  })
  assert.equal(login.status, 200, 'Payload preview login')
  const cookie = login.headers.getSetCookie().find((value) => value.startsWith('payload-token='))?.split(';')[0]
  assert.ok(cookie, 'Payload login set a session cookie')
  await login.body?.cancel()
  const session = await request('/api/users/me', { headers: { Cookie: cookie } })
  assert.equal(session.status, 200)
  const identity = await session.json() as { user?: { id: string; email: string } }
  assert.equal(identity.user?.id, fixture.id)
  assert.equal(identity.user?.email, fixture.email)
  const dashboard = await request('/admin', { headers: { Cookie: cookie } })
  assert.equal(dashboard.status, 200)
  assert.match(await dashboard.text(), /St. David University Institute/i)
  const anonymousJob = await request('/api/payload-jobs/run', { headers: { Cookie: cookie } })
  assert.equal(anonymousJob.status, 403)
  console.log('Disposable legacy-format password authenticated and opened the protected Payload dashboard')
}

async function verifySMTP() {
  const secrets = JSON.parse(await readFile(join(directory, 'preview-secrets.json'), 'utf8')) as {
    SDU_SMTP_PROBE_KEY: string
  }
  const response = await request('/api/sdu-rehearsal/smtp', {
    method: 'POST',
    headers: { Authorization: `Bearer ${secrets.SDU_SMTP_PROBE_KEY}` },
  })
  const result = await response.json() as {
    accepted?: boolean
    code?: string
    command?: string
    responseCode?: number
    connectionError?: string
  }
  if (!response.ok || result.accepted !== true) {
    console.error(JSON.stringify({
      status: response.status,
      code: result.code,
      command: result.command,
      responseCode: result.responseCode,
      connectionError: result.connectionError,
    }))
    process.exitCode = 1
    return
  }
  console.log('Spacemail accepted the synthetic message from the protected rehearsal Worker')
}

try {
  if (mode !== 'smtp') await verifySite(evidenceDirectory)
  else await verifySMTP()
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Protected preview verification failed')
  process.exitCode = 1
}
