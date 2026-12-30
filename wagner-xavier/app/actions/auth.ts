'use server'
import bcrypt from 'bcryptjs'
import { timingSafeEqual, createHash } from 'node:crypto'
import { redirect } from 'next/navigation'
import { one, q } from '@/lib/db'
import { clientIp, createSession, currentTokenHash, destroySession, requireUser, throttled } from '@/lib/auth'
import { isEmail, str, type State } from '@/lib/form'

const DUMMY = bcrypt.hashSync('tempo-constante', 12)
const password = (f: FormData, k = 'password') => String(f.get(k) ?? '')
const weak = (p: string) => (p.length < 8 ? 'A senha precisa de pelo menos 8 caracteres.' : p.length > 72 ? 'Senha longa demais (máx. 72).' : '')

export async function login(_: State, f: FormData): Promise<State> {
  const email = str(f, 'email').toLowerCase()
  if ((await throttled(`login:${await clientIp()}:${email}`, 8)) || (await throttled(`login-ip:${await clientIp()}`, 40)))
    return { error: 'Muitas tentativas. Aguarde 15 minutos.' }
  const u = await one(`SELECT id,password_hash,role,status FROM hero.users WHERE email=$1`, [email])
  const ok = await bcrypt.compare(password(f), u?.password_hash ?? DUMMY)
  if (!u || !ok) return { error: 'E-mail ou senha incorretos.' }
  if (u.status === 'pending') return { error: 'Seu cadastro ainda aguarda aprovação.' }
  if (u.status === 'blocked') return { error: 'Acesso bloqueado. Fale com o Wagner.' }
  await createSession(u.id)
  redirect(u.role === 'admin' ? '/admin' : '/app')
}

export async function register(_: State, f: FormData): Promise<State> {
  const name = str(f, 'name', 100), email = str(f, 'email').toLowerCase(), pw = password(f)
  if (name.length < 3 || !isEmail(email)) return { error: 'Informe nome e e-mail válidos.' }
  if (weak(pw)) return { error: weak(pw) }
  if (await throttled(`register:${await clientIp()}`, 5)) return { error: 'Muitas tentativas. Aguarde 15 minutos.' }
  // Mesma resposta para e-mail novo ou existente, para não revelar quem é aluno.
  await q(`INSERT INTO hero.users(name,email,phone,goal,password_hash) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (email) DO NOTHING`,
    [name, email, str(f, 'phone', 30), str(f, 'goal', 300), await bcrypt.hash(pw, 12)])
  return { ok: 'Cadastro enviado! Você poderá entrar assim que o Wagner aprovar o acesso.' }
}

export async function setup(_: State, f: FormData): Promise<State> {
  const expected = process.env.SETUP_TOKEN
  if (!expected) return { error: 'SETUP_TOKEN não configurado na Vercel.' }
  if (await throttled(`setup:${await clientIp()}`, 5)) return { error: 'Muitas tentativas. Aguarde 15 minutos.' }
  const sha = (s: string) => createHash('sha256').update(s).digest()
  if (!timingSafeEqual(sha(str(f, 'token')), sha(expected))) return { error: 'Código de instalação incorreto.' }
  const name = str(f, 'name', 100), email = str(f, 'email').toLowerCase(), pw = password(f)
  if (name.length < 3 || !isEmail(email)) return { error: 'Informe nome e e-mail válidos.' }
  if (weak(pw)) return { error: weak(pw) }
  const u = await one(
    `INSERT INTO hero.users(name,email,password_hash,role,status)
     SELECT $1,$2,$3,'admin','active' WHERE NOT EXISTS (SELECT 1 FROM hero.users WHERE role='admin')
     ON CONFLICT (email) DO NOTHING RETURNING id`, [name, email, await bcrypt.hash(pw, 12)])
  if (!u) return { error: 'Já existe um administrador ou este e-mail está em uso.' }
  await createSession(u.id)
  redirect('/admin')
}

export async function logout() {
  await destroySession()
  redirect('/login')
}

export async function updateProfile(_: State, f: FormData): Promise<State> {
  const u = await requireUser()
  const name = str(f, 'name', 100)
  if (name.length < 3) return { error: 'Nome muito curto.' }
  await q(`UPDATE hero.users SET name=$1, phone=$2, goal=$3 WHERE id=$4`, [name, str(f, 'phone', 30), str(f, 'goal', 300), u.id])
  return { ok: 'Dados salvos.' }
}

export async function changePassword(_: State, f: FormData): Promise<State> {
  const u = await requireUser()
  if (await throttled(`pw:${u.id}`, 8)) return { error: 'Muitas tentativas. Aguarde 15 minutos.' }
  const row = await one(`SELECT password_hash FROM hero.users WHERE id=$1`, [u.id])
  if (!(await bcrypt.compare(password(f, 'current'), row.password_hash))) return { error: 'Senha atual incorreta.' }
  const pw = password(f)
  if (weak(pw)) return { error: weak(pw) }
  await q(`UPDATE hero.users SET password_hash=$1 WHERE id=$2`, [await bcrypt.hash(pw, 12), u.id])
  await q(`DELETE FROM hero.sessions WHERE user_id=$1 AND token_hash<>$2`, [u.id, await currentTokenHash()])
  return { ok: 'Senha alterada. Os outros aparelhos foram desconectados.' }
}
