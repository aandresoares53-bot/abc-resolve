// Cria/atualiza as tabelas do site no Turso.
// Roda no build da Vercel (vercel.json) e pode ser rodado à mão: npm run db:migrate
//
// Variáveis usadas (nunca coloque os valores no código):
//   TURSO_DATABASE_URL  libsql://<banco>-<org>.turso.io
//   TURSO_AUTH_TOKEN    token do banco
//   ADMIN_EMAIL, ADMIN_PASSWORD (opcionais) criam o primeiro admin se ele não existir

import { createClient } from '@libsql/client'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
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

async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) return

  const existing = await db.execute({ sql: 'SELECT "id" FROM "User" WHERE "email" = ?', args: [email] })
  if (existing.rows.length > 0) return

  const now = new Date().toISOString()
  await db.execute({
    sql: 'INSERT INTO "User" ("id", "email", "name", "password", "role", "active", "createdAt", "updatedAt") VALUES (?, ?, ?, ?, ?, 1, ?, ?)',
    args: [randomUUID(), email, process.env.ADMIN_NAME || 'Wagner Xavier', await bcrypt.hash(password, 10), 'ADMIN', now, now],
  })
  console.log(`[turso-migrate] admin criado: ${email}`)
}

try {
  await migrate()
  await ensureAdmin()
  console.log('[turso-migrate] banco pronto.')
} catch (err) {
  console.error('[turso-migrate] falhou:', err)
  process.exit(1)
} finally {
  db.close()
}
