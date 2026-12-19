// Cria/atualiza as tabelas do site no Turso.
// Roda no build da Vercel (vercel.json) e pode ser rodado à mão: npm run db:migrate
//
// Variáveis usadas (nunca coloque os valores no código):
//   TURSO_DATABASE_URL  libsql://<banco>-<org>.turso.io
//   TURSO_AUTH_TOKEN    token do banco

import { createClient } from '@libsql/client'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const migrationsDir = path.join(here, '..', 'prisma', 'turso-migrations')

const url = process.env.TURSO_DATABASE_URL
if (!url) {
  console.warn('[turso-migrate] TURSO_DATABASE_URL não definida; pulando as migrações.')
  process.exit(0)
}

const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN })

async function migrate() {
  await db.execute(
    'CREATE TABLE IF NOT EXISTS "_app_migrations" ("name" TEXT NOT NULL PRIMARY KEY, "appliedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)'
  )
  const applied = new Set(
    (await db.execute('SELECT "name" FROM "_app_migrations"')).rows.map((r) => r.name)
  )
  const files = (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort()

  for (const file of files) {
    if (applied.has(file)) continue
    const sql = await readFile(path.join(migrationsDir, file), 'utf8')
    console.log(`[turso-migrate] aplicando ${file}`)
    await db.batch(
      [
        ...splitStatements(sql),
        { sql: 'INSERT INTO "_app_migrations" ("name") VALUES (?)', args: [file] },
      ],
      'write'
    )
  }
}

function splitStatements(sql) {
  return sql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
}

try {
  await migrate()
  console.log('[turso-migrate] banco pronto.')
} catch (err) {
  console.error('[turso-migrate] falhou:', err)
  process.exit(1)
} finally {
  db.close()
}
