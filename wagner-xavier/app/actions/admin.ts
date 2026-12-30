'use server'
import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { one, q } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { cents, dec, int, isEmail, isoDate, isUuid, str, type State } from '@/lib/form'
import { slugify } from '@/lib/format'

const done = (ok = 'Salvo.'): State => (revalidatePath('/admin', 'layout'), { ok })

async function student(f: FormData) {
  const id = str(f, 'user_id')
  if (!isUuid(id)) return null
  return one<{ id: string }>(`SELECT id FROM hero.users WHERE id=$1 AND role='student'`, [id])
}

export async function createStudent(_: State, f: FormData): Promise<State> {
  await requireAdmin()
  const name = str(f, 'name', 100), email = str(f, 'email').toLowerCase(), pw = String(f.get('password') ?? '')
  if (name.length < 3 || !isEmail(email)) return { error: 'Informe nome e e-mail válidos.' }
  if (pw.length < 8 || pw.length > 72) return { error: 'Senha provisória: de 8 a 72 caracteres.' }
  const u = await one(
    `INSERT INTO hero.users(name,email,phone,goal,password_hash,status,plan_id) VALUES ($1,$2,$3,$4,$5,'active',$6)
     ON CONFLICT (email) DO NOTHING RETURNING id`,
    [name, email, str(f, 'phone', 30), str(f, 'goal', 300), await bcrypt.hash(pw, 12), int(f, 'plan_id') || null])
  if (!u) return { error: 'E-mail já cadastrado.' }
  redirect(`/admin/alunos/${u.id}`)
}

export async function updateStudent(_: State, f: FormData): Promise<State> {
  await requireAdmin()
  const s = await student(f)
  const status = str(f, 'status')
  if (!s || !['pending', 'active', 'blocked'].includes(status)) return { error: 'Dados inválidos.' }
  await q(`UPDATE hero.users SET status=$2, plan_id=$3, goal=$4, notes=$5, phone=$6 WHERE id=$1`,
    [s.id, status, int(f, 'plan_id') || null, str(f, 'goal', 300), str(f, 'notes', 2000), str(f, 'phone', 30)])
  if (status !== 'active') await q(`DELETE FROM hero.sessions WHERE user_id=$1`, [s.id])
  return done()
}

export async function approveStudent(f: FormData) {
  await requireAdmin()
  const s = await student(f)
  if (s) await q(`UPDATE hero.users SET status='active' WHERE id=$1`, [s.id])
  done()
}

export async function resetPassword(_: State, f: FormData): Promise<State> {
  await requireAdmin()
  const s = await student(f)
  const pw = String(f.get('password') ?? '')
  if (!s || pw.length < 8 || pw.length > 72) return { error: 'A nova senha precisa de 8 a 72 caracteres.' }
  await q(`UPDATE hero.users SET password_hash=$2 WHERE id=$1`, [s.id, await bcrypt.hash(pw, 12)])
  await q(`DELETE FROM hero.sessions WHERE user_id=$1`, [s.id])
  return done('Senha redefinida.')
}

export async function deleteStudent(_: State, f: FormData): Promise<State> {
  await requireAdmin()
  const s = await student(f)
  if (!s) return { error: 'Aluno não encontrado.' }
  if (str(f, 'confirm') !== 'EXCLUIR') return { error: 'Digite EXCLUIR para confirmar.' }
  await q(`DELETE FROM hero.users WHERE id=$1`, [s.id])
  revalidatePath('/admin', 'layout')
  redirect('/admin/alunos')
}

export async function createWorkout(_: State, f: FormData): Promise<State> {
  await requireAdmin()
  const s = await student(f)
  const title = str(f, 'title', 100)
  if (!s || !title) return { error: 'Informe o título.' }
  const w = await one(`INSERT INTO hero.workouts(user_id,title,objective) VALUES ($1,$2,$3) RETURNING id`, [s.id, title, str(f, 'objective', 300)])
  redirect(`/admin/treinos/${w.id}`)
}

export async function copyWorkout(_: State, f: FormData): Promise<State> {
  await requireAdmin()
  const s = await student(f)
  if (!s) return { error: 'Escolha o aluno.' }
  const w = await one(
    `WITH src AS (SELECT * FROM hero.workouts WHERE id=$1),
          nw AS (INSERT INTO hero.workouts(user_id,title,objective) SELECT $2,title,objective FROM src RETURNING id),
          ex AS (INSERT INTO hero.exercises(workout_id,day,name,sets,reps,load,rest_seconds,video_url,notes,sort)
                 SELECT nw.id,day,name,sets,reps,load,rest_seconds,video_url,notes,sort FROM hero.exercises, nw WHERE workout_id=$1)
     SELECT id FROM nw`, [int(f, 'workout_id'), s.id])
  if (!w) return { error: 'Treino não encontrado.' }
  redirect(`/admin/treinos/${w.id}`)
}

export async function toggleWorkout(f: FormData) {
  await requireAdmin()
  await q(`UPDATE hero.workouts SET active = NOT active WHERE id=$1`, [int(f, 'workout_id')])
  done()
}

export async function addExercise(_: State, f: FormData): Promise<State> {
  await requireAdmin()
  const name = str(f, 'name', 120), video = str(f, 'video_url', 300)
  if (!name) return { error: 'Informe o exercício.' }
  if (video && !/^https:\/\//i.test(video)) return { error: 'O vídeo deve ser um link https://' }
  const r = await one(
    `INSERT INTO hero.exercises(workout_id,day,name,sets,reps,load,rest_seconds,video_url,notes,sort)
     SELECT w.id,$2,$3,$4,$5,$6,$7,$8,$9,(SELECT count(*) FROM hero.exercises WHERE workout_id=w.id)
       FROM hero.workouts w WHERE w.id=$1 RETURNING id`,
    [int(f, 'workout_id'), str(f, 'day', 30) || 'A', name, int(f, 'sets') ?? 3, str(f, 'reps', 30) || '12',
      str(f, 'load', 30), int(f, 'rest_seconds') ?? 60, video, str(f, 'notes', 500)])
  return r ? done(`${name} adicionado.`) : { error: 'Treino não encontrado.' }
}

export async function removeExercise(f: FormData) {
  await requireAdmin()
  await q(`DELETE FROM hero.exercises WHERE id=$1`, [int(f, 'id')])
  done()
}

export async function addStudentMeasurement(_: State, f: FormData): Promise<State> {
  await requireAdmin()
  const s = await student(f)
  const vals = ['weight', 'body_fat', 'chest', 'waist', 'hip', 'arm', 'thigh'].map((k) => dec(f, k))
  if (!s || vals.every((v) => v === null)) return { error: 'Preencha pelo menos uma medida.' }
  await q(`INSERT INTO hero.measurements(user_id,weight,body_fat,chest,waist,hip,arm,thigh,note) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [s.id, ...vals, str(f, 'note', 500)])
  return done('Avaliação registrada.')
}

export async function addPayment(_: State, f: FormData): Promise<State> {
  await requireAdmin()
  const s = await student(f)
  const amount = cents(f, 'amount'), due = isoDate(f, 'due_date'), description = str(f, 'description', 150)
  if (!s || amount === null || !due || !description) return { error: 'Preencha aluno, descrição, valor e vencimento.' }
  await q(`INSERT INTO hero.payments(user_id,description,amount_cents,due_date) VALUES ($1,$2,$3,$4)`, [s.id, description, amount, due])
  return done('Cobrança lançada.')
}

export async function togglePaid(f: FormData) {
  await requireAdmin()
  await q(`UPDATE hero.payments SET paid_at = CASE WHEN paid_at IS NULL THEN now() END WHERE id=$1`, [int(f, 'id')])
  done()
}

export async function replyStudent(_: State, f: FormData): Promise<State> {
  await requireAdmin()
  const s = await student(f)
  const body = str(f, 'body', 2000)
  if (!s || !body) return { error: 'Escreva uma mensagem.' }
  await q(`INSERT INTO hero.messages(student_id,from_admin,body) VALUES ($1,true,$2)`, [s.id, body])
  return (revalidatePath('/admin', 'layout'), {})
}

export async function savePlan(_: State, f: FormData): Promise<State> {
  await requireAdmin()
  const id = int(f, 'id'), name = str(f, 'name', 100), price = cents(f, 'price'), category = str(f, 'category', 40)
  if (!name || price === null || !category) return { error: 'Preencha nome, categoria e preço.' }
  const vals = [name, category, price, str(f, 'description', 500), f.get('active') === 'on']
  try {
    if (id) await q(`UPDATE hero.plans SET name=$1,category=$2,price_cents=$3,description=$4,active=$5 WHERE id=$6`, [...vals, id])
    else await q(`INSERT INTO hero.plans(name,category,price_cents,description,active,sort) VALUES ($1,$2,$3,$4,$5,100)`, vals)
  } catch (e: any) {
    if (e.code === '23505') return { error: 'Já existe um plano com esse nome.' }
    throw e
  }
  revalidatePath('/')
  return done()
}

export async function savePost(_: State, f: FormData): Promise<State> {
  await requireAdmin()
  const id = int(f, 'id'), title = str(f, 'title', 150), body = str(f, 'body', 50_000)
  if (!title || !body) return { error: 'Título e texto são obrigatórios.' }
  const vals = [title, str(f, 'category', 40) || 'Novidades', body, f.get('published') === 'on', f.get('members_only') === 'on']
  if (id) await q(`UPDATE hero.posts SET title=$1,category=$2,body=$3,published=$4,members_only=$5 WHERE id=$6`, [...vals, id])
  else {
    const base = slugify(title) || 'post'
    const taken = await one(`SELECT 1 FROM hero.posts WHERE slug=$1`, [base])
    await q(`INSERT INTO hero.posts(title,category,body,published,members_only,slug) VALUES ($1,$2,$3,$4,$5,$6)`,
      [...vals, taken ? `${base}-${Date.now().toString(36)}` : base])
  }
  revalidatePath('/', 'layout')
  if (!id) redirect('/admin/conteudos')
  return { ok: 'Publicação salva.' }
}

export async function toggleLead(f: FormData) {
  await requireAdmin()
  await q(`UPDATE hero.leads SET handled = NOT handled WHERE id=$1`, [int(f, 'id')])
  done()
}
