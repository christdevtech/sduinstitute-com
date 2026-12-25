const { BSON, MongoClient } = require('mongodb')

async function main() {
  if (!process.env.DATABASE_URI) throw new Error('Missing source connection')
  const client = new MongoClient(process.env.DATABASE_URI, { serverSelectionTimeoutMS: 8000 })
  try {
    await client.connect()
    const db = client.db()
    if (db.databaseName !== 'sdu') throw new Error('Unexpected source database')
    const listed = await db.listCollections({ type: 'collection' }, { nameOnly: true }).toArray()
    const startedAt = new Date().toISOString()
    const collections = {}
    let snapshotTime
    await client.withSession({ snapshot: true }, async (session) => {
      for (const { name } of listed.sort((a, b) => a.name.localeCompare(b.name))) {
        collections[name] = await db.collection(name).find({}, { session }).sort({ _id: 1 }).toArray()
      }
      snapshotTime = session.snapshotTime
    })
    const counts = Object.fromEntries(
      Object.entries(collections).map(([name, docs]) => [name, docs.length]),
    )
    process.stdout.write(BSON.EJSON.stringify({
      format: 1,
      database: db.databaseName,
      startedAt,
      finishedAt: new Date().toISOString(),
      snapshotTime,
      counts,
      collections,
    }, { relaxed: false }))
  } finally {
    await client.close()
  }
}

main().catch((error) => {
  console.error('Read-only MongoDB export failed', error.name, error.code ?? '')
  process.exitCode = 1
})
