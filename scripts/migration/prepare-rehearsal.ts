import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { EJSON } from 'bson'

type Document = Record<string, unknown> & { _id: string }
type Snapshot = {
  format: number
  database: string
  startedAt: string
  finishedAt: string
  snapshotTime: unknown
  counts: Record<string, number>
  collections: Record<string, Document[]>
}

const [sourcePath, outputPath] = process.argv.slice(2)
assert.ok(sourcePath && outputPath && sourcePath !== outputPath, 'Pass the private source and rehearsal paths')
const source: Snapshot = JSON.parse(JSON.stringify(EJSON.parse(await readFile(sourcePath, 'utf8'))))
assert.equal(source.database, 'sdu')
assert.equal(source.format, 1)

const excluded = new Set(['payload-jobs', 'payload-kvs', 'payload-locked-documents', 'payload-migrations'])
const collections: Snapshot['collections'] = {}
for (const [name, docs] of Object.entries(source.collections)) {
  assert.equal(docs.length, source.counts[name], `Source count mismatch for ${name}`)
  if (excluded.has(name)) continue
  switch (name) {
    case 'users':
      collections[name] = docs.map(({ _id, name, createdAt, updatedAt }) => ({
        _id, name, createdAt, updatedAt, email: `rehearsal-${_id}@example.invalid`,
      }))
      break
    case 'forms':
      collections[name] = docs.map((doc) => ({
        ...doc,
        emails: (doc.emails as Document[] | undefined)?.map((message) => ({
          ...message,
          emailFrom: 'sender@example.invalid',
          emailTo: 'recipient@example.invalid',
          replyTo: undefined,
          cc: undefined,
          bcc: undefined,
        })),
      }))
      break
    case 'form-submissions':
      collections[name] = docs.map((doc) => ({
        ...doc,
        submissionData: (doc.submissionData as Document[] | undefined)?.map((field) => ({
          ...field,
          value: 'REDACTED',
        })),
      }))
      break
    case 'payload-preferences':
      collections[name] = docs.map((doc) => ({ ...doc, value: { rehearsal: true } }))
      break
    default:
      collections[name] = docs
  }
}

await writeFile(outputPath, JSON.stringify({
  ...source,
  collections,
  excluded: Object.fromEntries([...excluded].map((name) => [name, source.counts[name] ?? 0])),
}), { mode: 0o600, flag: 'wx' })
console.log('Prepared a redacted rehearsal snapshot from the verified Atlas snapshot')
