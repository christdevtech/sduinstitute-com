import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm, rmdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { getPlatformProxy } from 'wrangler'

const account = 'da1236b83cfcd90ab58933829ab4def5'
const sourceBucket = 'payload-cms'
const targetBucket = 'sduinstitute-media'
const prefix = 'payload-cms/sdu-media/'
type Bindings = { SOURCE_R2: R2Bucket; TARGET_R2: R2Bucket }
type MediaFile = { filename?: string | null; url?: string | null }
type Media = MediaFile & { prefix?: string | null; sizes?: Record<string, MediaFile | null> }

function objectMetadata(object: R2Object) {
  return JSON.stringify([
    Object.entries(object.httpMetadata ?? {}).sort(([left], [right]) => left.localeCompare(right)),
    Object.entries(object.customMetadata ?? {}).sort(([left], [right]) => left.localeCompare(right)),
  ])
}

async function inventory(bucket: R2Bucket, scope?: string) {
  const objects = new Map<string, R2Object>()
  let cursor: string | undefined
  do {
    const page = await bucket.list({
      prefix: scope,
      cursor,
      limit: 500,
      include: ['httpMetadata', 'customMetadata'],
    })
    for (const item of page.objects) objects.set(item.key, item)
    cursor = page.truncated ? page.cursor : undefined
  } while (cursor)
  return objects
}

function checksum(bytes: ArrayBuffer) {
  return createHash('sha256').update(new Uint8Array(bytes)).digest('hex')
}

function fingerprint(objects: Map<string, R2Object>) {
  const rows = [...objects.values()].sort((left, right) => left.key.localeCompare(right.key))
  return createHash('sha256').update(JSON.stringify(rows.map((object) => [
    object.key, object.version, object.size, object.etag, objectMetadata(object),
  ]))).digest('hex')
}

async function retry<T>(action: () => Promise<T>) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await action()
    } catch (error) {
      if (attempt === 3 || error instanceof assert.AssertionError) throw error
      await delay(750 * 2 ** attempt)
    }
  }
}

async function main() {
  const [snapshotPath, reportPath, mode, manifestPath] = process.argv.slice(2)
  assert.ok(snapshotPath && reportPath && ['--inventory', '--copy', '--retire-source'].includes(mode))
  assert.ok(mode !== '--retire-source' || manifestPath, 'Retirement requires the verified copy manifest')
  const snapshot = JSON.parse(await readFile(snapshotPath, 'utf8')) as {
    format: number
    database: string
    collections: { media: Media[] }
  }
  assert.equal(snapshot.database, 'sdu')
  assert.equal(snapshot.format, 1)
  const requested = new Set<string>()
  for (const item of snapshot.collections.media) {
    assert.ok(!item.prefix || item.prefix === 'sdu-media', 'Unexpected source media prefix')
    for (const file of [item, ...Object.values(item.sizes ?? {})]) {
      if (!file?.filename) continue
      assert.ok(!/[\\/]/.test(file.filename) && !['.', '..'].includes(file.filename))
      if (file.url && /^https?:\/\//.test(file.url)) {
        const path = decodeURIComponent(new URL(file.url).pathname)
        assert.equal(path, '/' + prefix + file.filename, 'Unexpected absolute media URL path')
      }
      requested.add(prefix + file.filename)
    }
  }
  const temp = await mkdtemp(join(tmpdir(), 'sdu-media-bindings-'))
  const configPath = join(temp, 'wrangler.json')
  try {
    await writeFile(configPath, JSON.stringify({
      name: 'sdu-media-rehearsal',
      account_id: account,
      compatibility_date: '2026-12-25',
      workers_dev: false,
      preview_urls: false,
      r2_buckets: [
        { binding: 'SOURCE_R2', bucket_name: sourceBucket, remote: true },
        { binding: 'TARGET_R2', bucket_name: targetBucket, remote: true },
      ],
    }))
    const proxy = await getPlatformProxy<Bindings>({ configPath, remoteBindings: true, persist: false })
    try {
      const { SOURCE_R2: source, TARGET_R2: target } = proxy.env
      const [originals, current] = await Promise.all([inventory(source, prefix), inventory(target)])
      if (mode === '--retire-source') {
        const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as {
          sourceBucket: string; targetBucket: string; prefix: string; sourceKeys: string[];
          sourceFingerprint: string; targetFingerprint: string; verified: { key: string }[];
        }
        assert.equal(manifest.sourceBucket, sourceBucket)
        assert.equal(manifest.targetBucket, targetBucket)
        assert.equal(manifest.prefix, prefix)
        const keys = [...requested].sort()
        assert.ok(keys.length > 0 && keys.length <= 1000, 'Review legacy cleanup scope')
        assert.deepEqual(manifest.sourceKeys, keys)
        assert.deepEqual(manifest.verified.map(({ key }) => key).sort(), keys)
        const copies = new Map([...current].filter(([key]) => requested.has(key)))
        assert.equal(copies.size, keys.length, 'A verified destination object is missing')
        assert.equal(fingerprint(copies), manifest.targetFingerprint, 'The verified destination versions changed')
        if (originals.size) {
          assert.equal(fingerprint(originals), manifest.sourceFingerprint, 'The source versions changed')
          await retry(() => source.delete(keys))
        }
        assert.equal((await inventory(source, prefix)).size, 0, 'Some SDU source objects remain')
        await writeFile(reportPath, JSON.stringify({
          sourceBucket, targetBucket, prefix, approvedKeys: keys, removed: originals.size,
          destinationFingerprint: manifest.targetFingerprint,
        }, null, 2), { flag: 'wx', mode: 0o600 })
        console.log(`Retired ${originals.size} legacy SDU originals and variants. Verified ${copies.size} destination objects.`)
        return
      }
      assert.ok(originals.size > 0, 'Source prefix is empty')
      assert.ok(originals.size <= 5000, 'Review the size of the SDU source prefix before copying')
      for (const key of current.keys()) {
        assert.ok(originals.has(key), 'The target contains a key outside the current source inventory')
      }
      const missing = [...requested].filter((key) => !originals.has(key)).sort()
      const unreferenced = [...originals.keys()].filter((key) => !requested.has(key)).sort()
      const totalBytes = [...originals.values()].reduce((size, item) => size + item.size, 0)
      const sourceFingerprint = fingerprint(originals)
      let targetFingerprint = fingerprint(current)
      const verified: { key: string; size: number; sha256: string; contentType?: string }[] = []
      console.log(JSON.stringify({
        mediaRecords: snapshot.collections.media.length,
        requested: requested.size,
        present: requested.size - missing.length,
        missing: missing.length,
        unreferenced: unreferenced.length,
        sourceObjects: originals.size,
        sourceBytes: totalBytes,
        preexistingTargetObjects: current.size,
      }))
      if (mode === '--copy') {
        const queue = originals.values()
        await Promise.all(Array.from({ length: 8 }, async () => {
          for (const listed of queue) {
            await retry(async () => {
              const object = await source.get(listed.key)
              assert.ok(object, 'Source object disappeared during copy')
              assert.equal(object.version, listed.version, 'Source object changed during copy')
              assert.equal(object.size, listed.size, 'Source size changed during copy')
              const bytes = await object.arrayBuffer()
              const sha256 = checksum(bytes)
              if (!(await target.head(listed.key))) {
                await target.put(listed.key, bytes, {
                  httpMetadata: object.httpMetadata,
                  customMetadata: object.customMetadata,
                  storageClass: object.storageClass,
                  onlyIf: new Headers({ 'If-None-Match': '*' }),
                })
              }
              const copy = await target.get(listed.key)
              assert.ok(copy, 'The destination object is missing')
              assert.equal(copy.size, object.size, 'Copied size differs')
              assert.equal(objectMetadata(copy), objectMetadata(object), 'Copied metadata differs')
              assert.equal(checksum(await copy.arrayBuffer()), sha256, 'Copied SHA-256 differs')
              verified.push({ key: listed.key, size: object.size, sha256, contentType: object.httpMetadata?.contentType })
            })
          }
        }))
        const final = await inventory(target)
        const endingSource = await inventory(source, prefix)
        assert.equal(fingerprint(endingSource), sourceFingerprint, 'Source inventory changed during copy')
        assert.equal(final.size, originals.size, 'Destination object count differs')
        if (current.size === final.size) {
          assert.equal(fingerprint(final), targetFingerprint, 'Destination inventory changed during verification')
        }
        targetFingerprint = fingerprint(final)
        assert.equal(verified.reduce((total, item) => total + item.size, 0), totalBytes)
      }
      await writeFile(reportPath, JSON.stringify({
        sourceBucket,
        targetBucket,
        prefix,
        missing,
        unreferenced,
        sourceKeys: [...originals.keys()].sort(),
        sourceFingerprint,
        targetFingerprint,
        totalBytes,
        verified: verified.sort((a, b) => a.key.localeCompare(b.key)),
      }, null, 2), { flag: 'wx', mode: 0o600 })
      console.log(mode === '--copy'
        ? `Verified ${verified.length} copied objects`
        : `Checked inventory for ${originals.size} source and ${current.size} destination objects`)
    } finally {
      await proxy.dispose()
    }
  } finally {
    // Only this command's generated file and now-empty temporary directory are removed.
    await rm(configPath, { force: true })
    await rmdir(temp).catch(() => {})
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Media migration failed')
  process.exitCode = 1
})
