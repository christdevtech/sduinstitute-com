import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'

const [operation, localPath, firstPath, secondPath] = process.argv.slice(2)
assert.ok(localPath && firstPath && (operation === 'prepare' || operation === 'compare'))
const local = new DatabaseSync(localPath, { readOnly: true })
const identifier = (name: string) => `"${name.replaceAll('"', '""')}"`

function tables(database: DatabaseSync) {
  return database.prepare("SELECT name, sql FROM sqlite_schema WHERE type = 'table' ORDER BY name")
    .all()
    .map((row) => ({ name: String(row.name), sql: String(row.sql) }))
    .filter(({ name }) => !/^(sqlite_|_cf_|_mf_)/.test(name))
}

function literal(value: unknown) {
  if (value === null) return 'NULL'
  if (typeof value === 'number' || typeof value === 'bigint') return String(value)
  if (value instanceof Uint8Array) return `X'${Buffer.from(value).toString('hex')}'`
  assert.equal(typeof value, 'string')
  const text = String(value)
  return text.includes('\0')
    ? `CAST(X'${Buffer.from(text).toString('hex')}' AS TEXT)`
    : `'${text.replaceAll("'", "''")}'`
}

function prepare(dataPath: string, schemaPath: string) {
  const appTables = tables(local)
  const tableNames = new Set(appTables.map(({ name }) => name))
  const indexes = local.prepare("SELECT tbl_name, sql FROM sqlite_schema WHERE type = 'index' AND sql IS NOT NULL ORDER BY name")
    .all()
    .filter((row) => tableNames.has(String(row.tbl_name)))
    .map((row) => String(row.sql))
  const schema = [...appTables.map(({ sql }) => sql), ...indexes]
    .map((statement) => statement.endsWith(';') ? statement : statement + ';')
  const dataTables = appTables.filter(({ name }) => local.prepare(`SELECT 1 FROM ${identifier(name)} LIMIT 1`).get())
  const rowPlans = dataTables.map(({ name }) => {
    const table = identifier(name)
    const columns = local.prepare(`PRAGMA table_info(${table})`).all()
    const foreignKeys = local.prepare(`PRAGMA foreign_key_list(${table})`).all()
    assert.ok(foreignKeys.every((row) => Number(row.seq) === 0), `Review composite keys in ${name}`)
    const nullable = new Set(columns.filter((column) => !column.notnull && !column.pk).map((column) => String(column.name)))
    const deferredColumns = new Set(foreignKeys.map((row) => String(row.from)).filter((column) => nullable.has(column)))
    const parents = new Set(foreignKeys
      .filter((row) => !deferredColumns.has(String(row.from)))
      .map((row) => String(row.table)))
    const primary = columns.filter((column) => Number(column.pk) > 0).sort((a, b) => Number(a.pk) - Number(b.pk))
      .map((column) => String(column.name))
    return { name, table, deferredColumns, parents, primary }
  })
  const pending = new Map(rowPlans.map((plan) => [plan.name, plan]))
  const inserts: string[] = []
  const updates: string[] = []
  const record = (output: string[], statement: string, name: string) => {
    assert.ok(Buffer.byteLength(statement) < 100_000, `Review D1 statement size for ${name}`)
    output.push(statement)
  }
  while (pending.size) {
    const next = [...pending.values()].find(({ parents }) => [...parents].every((parent) => !pending.has(parent)))
    assert.ok(next, 'Required foreign-key cycle in data-bearing tables')
    const { name, table, primary, deferredColumns } = next
    for (const row of local.prepare(`SELECT * FROM ${table}`).all()) {
      const columns = Object.keys(row)
      const values = columns.map((column) => literal(deferredColumns.has(column) ? null : row[column]))
      const deferred = columns.filter((column) => deferredColumns.has(column) && row[column] !== null)
      record(inserts, `INSERT INTO ${table} (${columns.map(identifier).join(', ')}) VALUES (${values.join(', ')});`, name)
      if (deferred.length) {
        assert.ok(primary.length, `Missing primary key for restoring relations in ${name}`)
        const set = deferred.map((column) => `${identifier(column)}=${literal(row[column])}`).join(', ')
        const key = primary.map((column) => `${identifier(column)}=${literal(row[column])}`).join(' AND ')
        record(updates, `UPDATE ${table} SET ${set} WHERE ${key};`, name)
      }
    }
    pending.delete(name)
  }
  writeFileSync(schemaPath, schema.join('\n') + '\n', { flag: 'wx', mode: 0o600 })
  writeFileSync(dataPath, [...inserts, ...updates].join('\n') + '\n', { flag: 'wx', mode: 0o600 })
  console.log(`Prepared ${appTables.length} tables, ${inserts.length} rows and ${updates.length} relationship updates`)
}

function compare(remoteDumpPath: string) {
  const restored = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false })
  try {
    restored.exec(readFileSync(remoteDumpPath, 'utf8'))
    const liveTables = tables(local)
    assert.equal((restored.prepare('PRAGMA foreign_key_check').all()).length, 0, 'Hosted data has broken foreign keys')
    assert.deepEqual(tables(restored).map(({ name }) => name), liveTables.map(({ name }) => name), 'Hosted schema table inventory')
    let count = 0
    for (const { name } of liveTables) {
      const query = `SELECT * FROM ${identifier(name)}`
      const expected = local.prepare(query).all().map((row) => JSON.stringify(row)).sort()
      const received = restored.prepare(query).all().map((row) => JSON.stringify(row)).sort()
      assert.equal(received.length, expected.length, `Hosted row count for ${name}`)
      assert.ok(expected.every((row, index) => received[index] === row), `Hosted field parity for ${name}`)
      count += expected.length
    }
    console.log(`Hosted export matched ${count} rows across ${liveTables.length} tables with zero foreign-key violations`)
  } finally {
    restored.close()
  }
}

try {
  assert.equal(local.prepare('PRAGMA foreign_key_check').all().length, 0, 'Local D1 has broken foreign keys')
  if (operation === 'prepare') {
    assert.ok(secondPath, 'Supply separate schema and data output paths')
    prepare(secondPath, firstPath)
  } else {
    compare(firstPath)
  }
} finally {
  local.close()
}
