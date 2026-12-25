import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { isAbsolute, join } from 'node:path'
import { upsertRow } from '@payloadcms/drizzle'
import { buildVersionCollectionFields, getPayload, type CollectionSlug } from 'payload'
import { getPlatformProxy } from 'wrangler'

type Document = Record<string, unknown> & { _id: string }
type Revision = Document & { parent: string; updatedAt: string; latest?: boolean }
type Snapshot = {
  format: number
  database: string
  counts: Record<string, number>
  excluded: Record<string, number>
  collections: Record<string, Document[]>
}

const collections = [
  'users', 'media', 'categories', 'departments', 'staff', 'mentor-universities',
  'academic-programs', 'events', 'school-calendar', 'forms', 'form-submissions',
  'pages', 'posts', 'redirects', 'search', 'payload-preferences',
] as const satisfies readonly CollectionSlug[]
const versioned = ['academic-programs', 'departments', 'pages', 'posts'] as const
const mongoNames: Partial<Record<CollectionSlug, string>> = {
  staff: 'staffs',
  search: 'searches',
  'school-calendar': 'school-calendars',
}
const sourceName = (slug: CollectionSlug) => mongoNames[slug] ?? slug

function documentData({ _id, __v, ...data }: Document) {
  return data
}

function mediaData(doc: Document) {
  const data = documentData(doc)
  assert.ok(!data.prefix || data.prefix === 'sdu-media', 'Unexpected SDU media prefix')
  const mediaURL = (name: unknown) =>
    typeof name === 'string' && name
      ? `/api/media/file/${encodeURIComponent(name)}?prefix=sdu-media`
      : null
  const sizes = data.sizes as Record<string, Record<string, unknown> | null> | undefined
  return {
    ...data,
    prefix: 'sdu-media',
    url: mediaURL(data.filename),
    thumbnailURL: mediaURL(sizes?.thumbnail?.filename),
    sizes: sizes && Object.fromEntries(
      Object.entries(sizes).map(([key, size]) => [
        key,
        size && { ...size, url: mediaURL(size.filename) },
      ]),
    ),
  }
}

function placeholderData(slug: CollectionSlug, doc: Document) {
  switch (slug) {
    case 'users': return { email: doc.email }
    case 'categories':
    case 'forms': return { title: doc.title }
    case 'form-submissions': return { form: doc.form }
    case 'staff': return { fullName: doc.fullName }
    case 'mentor-universities': return { title: doc.title, country: doc.country, website: doc.website }
    case 'redirects': return { from: doc.from }
    case 'events': return {
      title: doc.title, eventType: doc.eventType, description: doc.description,
      startDate: doc.startDate, location: doc.location, targetAudience: doc.targetAudience,
    }
    case 'school-calendar': return {
      title: doc.title, academicYear: doc.academicYear, calendarType: doc.calendarType,
      startDate: doc.startDate, endDate: doc.endDate,
    }
    default: return {}
  }
}

let step = 'Validate the private rehearsal snapshot'
const differences = new Map<string, number>()

function compare(expected: unknown, actual: unknown, path: string) {
  if (Object.is(expected, actual) || expected === undefined || (expected === null && actual === undefined)) return
  if (Array.isArray(expected) && (Array.isArray(actual) || (!expected.length && actual == null))) {
    const rows = (actual ?? []) as unknown[]
    if (rows.length === expected.length) {
      expected.forEach((value, index) => compare(value, rows[index], `${path}[]`))
      return
    }
  } else if (expected && actual && typeof expected === 'object' && typeof actual === 'object' && !Array.isArray(expected)) {
    const row = actual as Record<string, unknown>
    for (const [key, value] of Object.entries(expected)) {
      if (key === '__v' || key === 'globalType') continue
      compare(value, key === '_id' ? row.id ?? row._id : row[key], `${path}.${key}`)
    }
    return
  }
  differences.set(path, (differences.get(path) ?? 0) + 1)
}

async function main() {
  const [filename, reportPath] = process.argv.slice(2)
  const state = process.env.SDU_REHEARSAL_STATE
  assert.ok(filename && reportPath && state && isAbsolute(state), 'Provide private snapshot, report and local state paths')
  assert.ok(!process.env.CLOUDFLARE_ENV, 'Use the local D1 scaffold environment')
  assert.notEqual(process.env.NODE_ENV, 'production')
  process.env.SMTP_HOST = ''
  process.env.SDU_RUN_CONTENT_REPAIRS = 'false'
  const snapshot = JSON.parse(await readFile(filename, 'utf8')) as Snapshot
  assert.equal(snapshot.format, 1)
  assert.equal(snapshot.database, 'sdu')
  const mapped = new Set<string>([
    ...collections.map(sourceName), 'globals', ...versioned.map((slug) => `_${slug}_versions`),
  ])
  for (const [name, count] of Object.entries(snapshot.counts)) {
    if (name in snapshot.excluded) {
      assert.equal(snapshot.excluded[name], count)
      assert.ok(!snapshot.collections[name])
    } else {
      assert.ok(mapped.has(name), `Unclassified source collection: ${name}`)
      assert.equal(snapshot.collections[name]?.length ?? 0, count, `Source count for ${name}`)
    }
  }

  const { default: config } = await import('../../src/payload.config')
  const payload = await getPayload({ config })
  const db = payload.db
  const writer = db as unknown as Parameters<typeof upsertRow>[0]['adapter']
  const report: Record<string, number> = {}
  try {
    for (const slug of collections) {
      const count = await db.count({ collection: slug })
      assert.equal(count.totalDocs, 0, `Local ${slug} must be empty`)
    }
    for (const global of payload.config.globals) {
      assert.ok(!(await db.findGlobal({ slug: global.slug }))?.id, `Local ${global.slug} must be empty`)
    }

    for (const slug of collections) {
      step = `Insert parent IDs for ${slug}`
      for (const doc of snapshot.collections[sourceName(slug)] ?? []) {
        assert.match(doc._id, /^[a-f0-9]{24}$/)
        await db.create({
          collection: slug, customID: doc._id, data: placeholderData(slug, doc), returning: false,
        })
      }
    }
    for (const slug of collections) {
      step = `Import ${slug}`
      const docs = snapshot.collections[sourceName(slug)] ?? []
      for (const doc of docs) {
        await db.updateOne({
          collection: slug, id: doc._id,
          data: slug === 'media' ? mediaData(doc) : documentData(doc),
          returning: false,
        })
      }
      const { totalDocs, docs: rows } = await db.find({
        collection: slug, limit: Math.max(1, docs.length + 1), pagination: false,
      })
      assert.equal(totalDocs, docs.length, `Imported count for ${slug}`)
      const ids = new Map(rows.map((row) => [String(row.id), row]))
      for (const doc of docs) {
        assert.ok(ids.has(doc._id), `Missing ${slug} ID`)
        compare(slug === 'media' ? mediaData(doc) : documentData(doc), ids.get(doc._id), slug)
      }
      report[slug] = totalDocs
      console.log(`${slug}: ${totalDocs}`)
    }

    for (const doc of snapshot.collections.globals ?? []) {
      step = 'Import globals'
      const data = documentData(doc)
      const global = payload.globals.config.find(({ slug }) => slug === data.globalType)
      assert.ok(global, 'Unrecognized source global')
      const table = db.tableNameMap.get(global.slug.replaceAll('-', '_'))
      assert.ok(table)
      await upsertRow({
        adapter: writer, db: writer.drizzle, customID: doc._id, globalSlug: global.slug,
        fields: global.flattenedFields, tableName: table, data, operation: 'create', ignoreResult: true,
      })
      const result = await db.findGlobal({ slug: global.slug })
      assert.equal(result?.id, doc._id, `Global ID for ${global.slug}`)
      compare(data, result, global.slug)
      report[`global:${global.slug}`] = 1
    }

    for (const slug of versioned) {
      step = `Import ${slug} revisions`
      const revisions = (snapshot.collections[`_${slug}_versions`] ?? []) as Revision[]
      const table = db.tableNameMap.get(`_${slug.replaceAll('-', '_')}${db.versionsSuffix}`)
      assert.ok(table, `Missing D1 revisions table for ${slug}`)
      const latest = new Map<string, Revision>()
      for (const revision of revisions) {
        const prior = latest.get(revision.parent)
        if (!prior || revision.updatedAt >= prior.updatedAt) latest.set(revision.parent, revision)
      }
      const fields = buildVersionCollectionFields(payload.config, payload.collections[slug].config, true)
      for (const revision of revisions) {
        await upsertRow({
          adapter: writer, db: writer.drizzle, customID: revision._id, collectionSlug: slug,
          tableName: table, fields, operation: 'create', ignoreResult: true,
          data: { ...documentData(revision), latest: revision.latest ?? latest.get(revision.parent) === revision },
        })
      }
      const result = await db.findVersions({ collection: slug, limit: Math.max(1, revisions.length + 1), pagination: false })
      assert.equal(result.totalDocs, revisions.length, `Imported revision count for ${slug}`)
      const ids = new Map(result.docs.map((row) => [String(row.id), row]))
      for (const revision of revisions) {
        const row = ids.get(revision._id)
        assert.ok(row, `Missing revision ID in ${slug}`)
        assert.equal(row.parent, revision.parent, `Revision parent for ${slug}`)
        compare(documentData(revision), row, `${slug}:versions`)
      }
      report[`versions:${slug}`] = result.totalDocs
      console.log(`${slug} revisions: ${result.totalDocs}`)
    }
  } finally {
    await db.destroy?.()
  }

  step = 'Check D1 foreign keys'
  const proxy = await getPlatformProxy<CloudflareEnv>({ remoteBindings: false, persist: { path: join(state, 'v3') } })
  try {
    assert.equal((await proxy.env.D1.prepare('PRAGMA foreign_key_check').all()).results.length, 0)
  } finally {
    await proxy.dispose()
  }
  const checks = Object.fromEntries([...differences].sort(([a], [b]) => a.localeCompare(b)))
  await writeFile(reportPath, JSON.stringify({ counts: report, excluded: snapshot.excluded, foreignKeyViolations: 0, differences: checks }, null, 2), {
    mode: '0600', flag: 'wx',
  })
  console.log(`Verified IDs, counts and foreign keys. Fields needing review: ${differences.size}`)
}

main().then(
  () => process.exit(0),
  (error: unknown) => {
    const cause = error instanceof Error && error.cause instanceof Error ? error.cause : undefined
    const constraint = cause?.message.match(/(?:NOT NULL constraint failed|no such table|UNIQUE constraint failed): [A-Za-z0-9_.]+/)
    console.error('Rehearsal import failed at', step, error instanceof assert.AssertionError ? error.message : constraint?.[0] ?? (cause ?? error as Error)?.name)
    process.exit(1)
  },
)
