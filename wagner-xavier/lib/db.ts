import pg from 'pg'

// date -> string AAAA-MM-DD; numeric -> number
pg.types.setTypeParser(1082, (v) => v)
pg.types.setTypeParser(1700, (v) => Number(v))

const g = globalThis as unknown as { pool?: pg.Pool }

export async function q<T = any>(text: string, params: unknown[] = []): Promise<T[]> {
  g.pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3, idleTimeoutMillis: 10_000 })
  const r = await g.pool.query(text, params as any[])
  return r.rows as T[]
}

export async function one<T = any>(text: string, params: unknown[] = []): Promise<T | undefined> {
  return (await q<T>(text, params))[0]
}
