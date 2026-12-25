import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

const origin = 'https://sduinstitute.com'
const [manifestPath, phase] = process.argv.slice(2)
assert.ok(manifestPath && (phase === '--gated' || phase === '--live'))

async function request(path: string, options: RequestInit = {}) {
  const response = await fetch(new URL(path, origin), {
    ...options,
    redirect: 'manual',
    signal: AbortSignal.timeout(30_000),
  })
  assert.equal(response.headers.get('X-SDU-Platform'), 'cloudflare', `Worker response for ${path}`)
  return response
}

try {
  const routes = [
    '/', '/academic-programs', '/departments', '/staff', '/events', '/apply', '/posts',
    '/search', '/sitemap.xml', '/pages-sitemap.xml', '/favicon.ico', '/admin/login',
  ]
  for (const path of routes) {
    const response = await request(path)
    assert.equal(response.status, 200, path)
    assert.doesNotMatch(response.headers.get('X-Robots-Tag') ?? '', /noindex/)
    if (path === '/sitemap.xml') {
      const sitemap = await response.text()
      assert.match(sitemap, /https:\/\/sduinstitute\.com\//)
      assert.doesNotMatch(sitemap, /workers\.dev|localhost|127\.0\.0\.1/)
    } else {
      await response.body?.cancel()
    }
  }

  const redirect = await fetch('https://www.sduinstitute.com/events?migration=probe', {
    redirect: 'manual', signal: AbortSignal.timeout(30_000),
  })
  assert.equal(redirect.status, 301)
  assert.equal(redirect.headers.get('Location'), `${origin}/events?migration=probe`)
  await redirect.body?.cancel()

  const catalog = await request('/api/academic-programs?limit=1&depth=1')
  assert.equal(catalog.status, 200)
  const programs = await catalog.json() as { totalDocs: number; docs: { department?: { id?: string } }[] }
  assert.equal(programs.totalDocs, 24)
  assert.ok(programs.docs[0]?.department?.id)
  for (const path of ['/api/users', '/api/form-submissions', '/api/payload-jobs/run']) {
    const response = await request(path)
    assert.equal(response.status, 403, path)
    await response.body?.cancel()
  }

  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as {
    verified: { key: string; sha256: string; size: number; contentType: string }[]
  }
  const images = manifest.verified.filter((item) => item.contentType === 'image/jpeg')
    .sort((left, right) => left.size - right.size)
  for (const index of [0, Math.floor(images.length / 2), images.length - 1]) {
    const image = images[index]
    assert.ok(image)
    const filename = encodeURIComponent(image.key.split('/').at(-1)!)
    const response = await request(`/api/media/file/${filename}?prefix=sdu-media`)
    assert.equal(response.status, 200)
    assert.match(response.headers.get('Content-Type') ?? '', /^image\/jpeg\b/)
    assert.equal(createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'), image.sha256)
  }

  // This request exercises the gate and login validation without attempting an account login.
  const login = await request('/api/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: '{}',
  })
  if (phase === '--gated') assert.equal(login.status, 503)
  else assert.ok([400, 401, 422].includes(login.status), `Expected login validation, got ${login.status}`)
  await login.body?.cancel()
  console.log(`Passed ${routes.length} live routes, the www redirect, catalog relationships, private API checks, three R2 images, and the ${phase.slice(2)} login check.`)
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Live SDU verification failed')
  process.exitCode = 1
}
