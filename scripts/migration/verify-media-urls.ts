import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'

type File = { filename?: string | null; url?: string | null }
type Media = File & { id?: string; _id?: string; sizes?: Record<string, File | null> }
type Verified = { key: string; size: number; contentType?: string }
const prefix = 'payload-cms/sdu-media/'
const legacyOrigin = 'https://pub-3de1a3c9ce604e4e8f0b2a82ae3862f3.r2.dev'

function mime(value: string | null | undefined) {
  return value?.split(';', 1)[0].toLowerCase()
}

async function call(url: URL, init?: RequestInit) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, {
        ...init,
        redirect: 'manual',
        signal: AbortSignal.timeout(20_000),
      })
      if (attempt === 3 || (response.status !== 429 && response.status < 500)) return response
      await response.body?.cancel()
    } catch (error) {
      if (attempt === 3) throw error
    }
    await delay(500 * 2 ** attempt)
  }
}

async function main() {
  const [snapshotPath, manifestPath, reportPath, origin] = process.argv.slice(2)
  assert.ok(snapshotPath && manifestPath && reportPath && origin)
  const candidate = new URL(origin)
  assert.equal(candidate.hostname, '127.0.0.1', 'Verify the rehearsal through its loopback Worker')
  const snapshot = JSON.parse(await readFile(snapshotPath, 'utf8')) as { collections: { media: Media[] } }
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as {
    prefix: string; targetBucket: string; missing: string[]; verified: Verified[]
  }
  assert.equal(manifest.prefix, prefix)
  assert.equal(manifest.targetBucket, 'sduinstitute-media')
  assert.equal(manifest.missing.length, 0)
  const verified = new Map(manifest.verified.map((item) => [item.key, item]))
  const media = new Map<string, Media>()
  let page = 1
  let hasNext: boolean
  do {
    const response = await call(new URL(`/api/media?depth=0&limit=100&page=${page++}`, candidate))
    assert.equal(response.status, 200, 'Candidate media collection HTTP status')
    const result = await response.json() as { docs: Media[]; hasNextPage: boolean; totalDocs: number }
    assert.equal(result.totalDocs, snapshot.collections.media.length)
    for (const item of result.docs) {
      assert.ok(item.id)
      media.set(item.id, item)
    }
    hasNext = result.hasNextPage
  } while (hasNext)
  assert.equal(media.size, snapshot.collections.media.length)

  const emitted = new Map<string, URL>()
  for (const doc of snapshot.collections.media) {
    assert.ok(doc._id)
    const record = media.get(doc._id)
    assert.ok(record, 'Candidate is missing a media record')
    const pairs = [[doc, record] as const, ...Object.entries(doc.sizes ?? {}).map(([name, file]) =>
      [file, record.sizes?.[name]] as const)]
    for (const [file, migrated] of pairs) {
      if (!file?.filename) continue
      assert.equal(migrated?.filename, file.filename, 'Candidate filename changed')
      assert.ok(migrated?.url, 'Candidate did not generate a media URL')
      const url = new URL(migrated.url, candidate)
      assert.equal(url.origin, candidate.origin, 'Candidate media URL unexpectedly serves a different origin')
      assert.equal(decodeURIComponent(url.pathname), `/api/media/file/${file.filename}`)
      assert.equal(url.searchParams.get('prefix'), 'sdu-media', 'Candidate URL lost its R2 prefix')
      const key = prefix + file.filename
      assert.ok(verified.has(key), 'Media URL is outside the verified R2 copy')
      emitted.set(key, url)
    }
  }
  assert.equal(emitted.size, verified.size, 'Every copied object must have a candidate media URL')

  const failures: { key: string; stage: string; status?: number }[] = []
  const requests = emitted.entries()
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (const [key, url] of requests) {
      const info = verified.get(key)!
      try {
        const response = await call(url, { headers: { Range: 'bytes=0-0' } })
        const range = response.headers.get('content-range')
        const expectedRange = `bytes 0-0/${info.size}`
        const typeMatches = !info.contentType || mime(response.headers.get('content-type')) === mime(info.contentType)
        const lengthMatches = response.status === 206
          ? range === expectedRange
          : Number(response.headers.get('content-length')) === info.size
        if (!response.ok || !typeMatches || !lengthMatches) {
          failures.push({ key, stage: 'candidate', status: response.status })
        }
        await response.body?.cancel()
      } catch {
        failures.push({ key, stage: 'candidate request' })
      }
      try {
        const legacy = new URL('/' + key.split('/').map(encodeURIComponent).join('/'), legacyOrigin)
        const response = await call(legacy, { method: 'HEAD' })
        if (!response.ok || Number(response.headers.get('content-length')) !== info.size) {
          failures.push({ key, stage: 'legacy', status: response.status })
        }
      } catch {
        failures.push({ key, stage: 'legacy request' })
      }
    }
  }))
  await writeFile(reportPath, JSON.stringify({ checked: emitted.size, failures }, null, 2), {
    flag: 'wx', mode: 0o600,
  })
  const groups = Object.fromEntries([...new Set(failures.map(({ stage }) => stage))]
    .map((stage) => [stage, failures.filter((failure) => failure.stage === stage).length]))
  console.log(JSON.stringify({ checked: emitted.size, failures: groups }))
  assert.equal(failures.length, 0, 'Some candidate or legacy media URLs need review')
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Media URL verification failed')
  process.exitCode = 1
})
