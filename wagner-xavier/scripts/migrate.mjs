// Cria o schema "hero" (idempotente) e carrega o conteúdo inicial uma única vez.
// Nunca toca em tabelas fora do schema "hero".
import fs from 'node:fs'
import pg from 'pg'

const names = ['DIRECT_URL', 'DATABASE_URL_UNPOOLED', 'DATABASE_URL', 'POSTGRES_URL']
const url = names.map((n) => process.env[n]).find((v) => /^postgres(ql)?:\/\/[^\s]+$/.test(v ?? ''))
if (!url) {
  // Diagnóstico sem expor valores.
  for (const n of names) {
    const v = process.env[n]
    console.log(`migrate: ${n} ${v === undefined ? 'ausente' : `inválida (tamanho ${v.length}, começa com postgres: ${v.startsWith('postgres')}, aspas/espaços: ${/["'\s]/.test(v)})`}`)
  }
  if (process.env.VERCEL) throw new Error('Nenhuma URL de Postgres válida nas variáveis do projeto')
  console.log('migrate: sem banco, pulando')
  process.exit(0)
}
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8')
const client = new pg.Client({ connectionString: url })
await client.connect()
try {
  await client.query('BEGIN')
  await client.query('SELECT pg_advisory_xact_lock(724301)')
  await client.query(read('../db/schema.sql'))
  const first = await client.query("INSERT INTO hero.meta(key) VALUES ('seed-v1') ON CONFLICT DO NOTHING")
  if (first.rowCount) {
    const { plans, posts } = JSON.parse(read('../db/seed.json'))
    for (const [i, [name, category, cents]] of plans.entries())
      await client.query('INSERT INTO hero.plans(name,category,price_cents,sort) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING', [name, category, cents, i])
    for (const p of posts)
      await client.query('INSERT INTO hero.posts(slug,title,category,body,published_on) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING', [p.slug, p.title, p.category, p.body, p.date])
  }
  await client.query('COMMIT')
  console.log('migrate: ok')
} catch (e) {
  await client.query('ROLLBACK')
  throw e
} finally {
  await client.end()
}
