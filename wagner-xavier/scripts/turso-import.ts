// Copia os dados do banco antigo (Postgres no Neon) para o Turso, uma vez só.
// Roda no build da Vercel depois de scripts/turso-migrate.mjs.
//
// Só copia se: DATABASE_URL aponta para o Postgres antigo, as variáveis do
// Turso existem e a tabela User no Turso ainda está vazia. Depois da primeira
// cópia, os próximos deploys pulam este passo.
//
// Também cria o primeiro admin a partir de ADMIN_EMAIL / ADMIN_PASSWORD, se
// essas variáveis existirem e o e-mail ainda não estiver cadastrado.

import { Client } from 'pg'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma'

// Ordem respeita as chaves estrangeiras.
const TABLES = [
  ['User', 'user'],
  ['Session', 'session'],
  ['WorkoutPlan', 'workoutPlan'],
  ['Workout', 'workout'],
  ['Exercise', 'exercise'],
  ['Progress', 'progress'],
  ['Message', 'message'],
  ['Payment', 'payment'],
] as const

const CHUNK = 100

async function importFromNeon() {
  const source = process.env.DATABASE_URL
  if (!source || !/^postgres(ql)?:\/\//.test(source)) {
    console.log('[turso-import] sem DATABASE_URL do Postgres antigo; nada para copiar.')
    return
  }

  if ((await prisma.user.count()) > 0) {
    console.log('[turso-import] o Turso já tem usuários; cópia já feita, pulando.')
    return
  }

  const pg = new Client({ connectionString: source })
  await pg.connect()
  try {
    for (const [table, model] of TABLES) {
      let rows: Record<string, unknown>[]
      try {
        rows = (await pg.query(`SELECT * FROM "${table}"`)).rows
      } catch (err: any) {
        if (err?.code === '42P01') {
          console.log(`[turso-import] tabela ${table} não existe no Neon; pulando.`)
          continue
        }
        throw err
      }

      for (let i = 0; i < rows.length; i += CHUNK) {
        await (prisma as any)[model].createMany({ data: rows.slice(i, i + CHUNK) })
      }
      console.log(`[turso-import] ${table}: ${rows.length} registro(s) copiado(s).`)
    }
  } finally {
    await pg.end()
  }
}

async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) return

  if (await prisma.user.findUnique({ where: { email } })) return

  await prisma.user.create({
    data: {
      email,
      name: process.env.ADMIN_NAME || 'Wagner Xavier',
      password: await bcrypt.hash(password, 10),
      role: 'ADMIN',
    },
  })
  console.log(`[turso-import] admin criado: ${email}`)
}

async function main() {
  await importFromNeon()
  await ensureAdmin()
}

// Sem Turso configurado não há o que fazer; sair antes de criar o cliente Prisma.
if (!process.env.TURSO_DATABASE_URL) {
  console.warn('[turso-import] TURSO_DATABASE_URL não definida; pulando.')
} else {
  main()
    .then(() => prisma.$disconnect())
    .catch(async (err) => {
      console.error('[turso-import] falhou:', err)
      await prisma.$disconnect().catch(() => {})
      process.exit(1)
    })
}
