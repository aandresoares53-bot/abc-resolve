import Link from 'next/link'
import { notFound } from 'next/navigation'
import { addExercise, copyWorkout, removeExercise, toggleWorkout } from '@/app/actions/admin'
import ActionForm from '@/components/ActionForm'
import { Card, Empty, Field, Select, Title } from '@/components/ui'
import { requireAdmin } from '@/lib/auth'
import { one, q } from '@/lib/db'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const id = Number((await params).id)
  if (!Number.isSafeInteger(id) || id < 1 || id > 2_000_000_000) notFound()
  const w = await one(`SELECT w.*,u.name FROM hero.workouts w JOIN hero.users u ON u.id=w.user_id WHERE w.id=$1`, [id])
  if (!w) notFound()
  const [ex, students] = await Promise.all([
    q(`SELECT * FROM hero.exercises WHERE workout_id=$1 ORDER BY day,sort,id`, [id]),
    q(`SELECT id,name FROM hero.users WHERE role='student' ORDER BY name`),
  ])
  return (
    <>
      <Title sub={`${w.name}${w.objective ? ` · ${w.objective}` : ''}`}>{w.title}</Title>
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href={`/admin/alunos/${w.user_id}`} className="btn-ghost">← Voltar ao aluno</Link>
        <form action={toggleWorkout}><input type="hidden" name="workout_id" value={id} /><button className="btn-ghost">{w.active ? 'Arquivar' : 'Reativar'}</button></form>
      </div>
      <Card title="Exercícios" className="mb-4">
        {!ex.length && <Empty>Adicione o primeiro exercício.</Empty>}
        {ex.map((e) => (
          <form key={e.id} action={removeExercise} className="flex items-center justify-between gap-3 border-b py-2 text-sm">
            <input type="hidden" name="id" value={e.id} />
            <span><b>{e.day} · {e.name}</b><br />{e.sets}×{e.reps}{e.load && ` · ${e.load}`} · {e.rest_seconds}s {e.notes && `· ${e.notes}`}</span>
            <button className="btn-ghost">Remover</button>
          </form>
        ))}
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Adicionar exercício">
          <ActionForm action={addExercise} submit="Adicionar" className="grid grid-cols-2 gap-3">
            <input type="hidden" name="workout_id" value={id} />
            <Field label="Treino (A, B, C…)" name="day" defaultValue="A" required />
            <Field label="Exercício" name="name" required />
            <Field label="Séries" name="sets" type="number" min={1} defaultValue={3} />
            <Field label="Repetições" name="reps" defaultValue="12" />
            <Field label="Carga" name="load" />
            <Field label="Descanso (s)" name="rest_seconds" type="number" min={0} defaultValue={60} />
            <Field label="Link do vídeo" name="video_url" type="url" className="col-span-2" />
            <Field label="Observações" name="notes" className="col-span-2" />
          </ActionForm>
        </Card>
        <Card title="Copiar para outro aluno">
          <ActionForm action={copyWorkout} submit="Copiar programa">
            <input type="hidden" name="workout_id" value={id} />
            <Select label="Aluno" name="user_id" defaultValue="" required><option value="" disabled>Selecione</option>{students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
          </ActionForm>
        </Card>
      </div>
    </>
  )
}
