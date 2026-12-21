import { PrismaClient } from '@prisma/client'
import { PrismaLibSQL } from '@prisma/adapter-libsql'
import { createClient } from '@libsql/client'

// Banco no Turso. As credenciais vêm só das variáveis de ambiente
// TURSO_DATABASE_URL e TURSO_AUTH_TOKEN (configuradas na Vercel).
function createPrismaClient() {
  const url = process.env.TURSO_DATABASE_URL
  if (!url) {
    throw new Error('TURSO_DATABASE_URL não está definida')
  }

  const libsql = createClient({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN,
  })

  return new PrismaClient({
    adapter: new PrismaLibSQL(libsql),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

function getPrisma() {
  if (!globalForPrisma.prisma) globalForPrisma.prisma = createPrismaClient()
  return globalForPrisma.prisma
}

// O cliente só é criado no primeiro uso, para o build não exigir as variáveis.
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrisma()
    const value = Reflect.get(client, prop)
    return typeof value === 'function' ? value.bind(client) : value
  },
})
