'use server'
// Toda consulta aqui usa o id da SESSÃO, nunca um id de usuário vindo do formulário.
import { revalidatePath } from 'next/cache'
import { q, one } from '@/lib/db'
import { requireStudent, throttled } from '@/lib/auth'
import { dec, int, str, type State } from '@/lib/form'

export async function logWorkout(_: State, f: FormData): Promise<State> {
  const u = await requireStudent()
  const effort = int(f, 'effort')
  const r = await one(
    `INSERT INTO hero.workout_logs(user_id,workout_id,day,effort,note)
     SELECT w.user_id, w.id, $3, $4, $5 FROM hero.workouts w
      WHERE w.id=$1 AND w.user_id=$2 AND w.active
        AND EXISTS (SELECT 1 FROM hero.exercises e WHERE e.workout_id=w.id AND e.day=$3)
     RETURNING id`,
    [int(f, 'workout_id'), u.id, str(f, 'day', 30), effort && effort >= 1 && effort <= 10 ? effort : null, str(f, 'note', 500)])
  if (!r) return { error: 'Treino não encontrado.' }
  revalidatePath('/app', 'layout')
  return { ok: 'Treino registrado. Bom trabalho!' }
}

export async function addMeasurement(_: State, f: FormData): Promise<State> {
  const u = await requireStudent()
  const vals = ['weight', 'body_fat', 'chest', 'waist', 'hip', 'arm', 'thigh'].map((k) => dec(f, k))
  if (vals.every((v) => v === null)) return { error: 'Preencha pelo menos uma medida.' }
  await q(`INSERT INTO hero.measurements(user_id,weight,body_fat,chest,waist,hip,arm,thigh,note) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [u.id, ...vals, str(f, 'note', 500)])
  revalidatePath('/app', 'layout')
  return { ok: 'Medidas registradas.' }
}

export async function sendToCoach(_: State, f: FormData): Promise<State> {
  const u = await requireStudent()
  const body = str(f, 'body', 2000)
  if (!body) return { error: 'Escreva uma mensagem.' }
  if (await throttled(`msg:${u.id}`, 60)) return { error: 'Muitas mensagens em sequência.' }
  await q(`INSERT INTO hero.messages(student_id,from_admin,body) VALUES ($1,false,$2)`, [u.id, body])
  revalidatePath('/app/mensagens')
  return {}
}
