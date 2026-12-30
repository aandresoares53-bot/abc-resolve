import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { cache } from 'react'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { one, q } from './db'

export type User = {
  id: string; name: string; email: string; phone: string; goal: string
  role: 'admin' | 'student'; status: string; plan_id: number | null
}

const COOKIE = 'hero_session'
const DAYS = 30
const hash = (t: string) => createHash('sha256').update(t).digest('hex')

export async function createSession(userId: string) {
  const token = randomBytes(32).toString('base64url')
  await q(`DELETE FROM hero.sessions WHERE expires_at < now()`)
  await q(`INSERT INTO hero.sessions(token_hash,user_id,expires_at) VALUES ($1,$2, now() + interval '${DAYS} days')`, [hash(token), userId])
  ;(await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: DAYS * 86400,
  })
}

export async function destroySession() {
  const jar = await cookies()
  const t = jar.get(COOKIE)?.value
  if (t) await q(`DELETE FROM hero.sessions WHERE token_hash=$1`, [hash(t)])
  jar.delete(COOKIE)
}

export async function currentTokenHash() {
  const t = (await cookies()).get(COOKIE)?.value
  return t ? hash(t) : ''
}

export const getUser = cache(async (): Promise<User | null> => {
  const h = await currentTokenHash()
  if (!h) return null
  const u = await one<User>(
    `SELECT u.id,u.name,u.email,u.phone,u.goal,u.role,u.status,u.plan_id
       FROM hero.sessions s JOIN hero.users u ON u.id=s.user_id
      WHERE s.token_hash=$1 AND s.expires_at > now() AND u.status='active'`, [h])
  return u ?? null
})

export async function requireStudent() {
  const u = await getUser()
  if (!u) redirect('/login')
  if (u.role !== 'student') redirect('/admin')
  return u
}

export async function requireAdmin() {
  const u = await getUser()
  if (!u) redirect('/login')
  if (u.role !== 'admin') redirect('/app')
  return u
}

export async function requireUser() {
  const u = await getUser()
  if (!u) redirect('/login')
  return u
}

export async function clientIp() {
  const h = await headers()
  return h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
}

/** Registra uma tentativa e informa se o limite da janela de 15 min foi excedido. */
export async function throttled(key: string, max: number) {
  await q(`DELETE FROM hero.attempts WHERE at < now() - interval '1 day'`)
  await q(`INSERT INTO hero.attempts(key) VALUES ($1)`, [key])
  const r = await one<{ n: number }>(`SELECT count(*)::int n FROM hero.attempts WHERE key=$1 AND at > now() - interval '15 minutes'`, [key])
  return r!.n > max
}
