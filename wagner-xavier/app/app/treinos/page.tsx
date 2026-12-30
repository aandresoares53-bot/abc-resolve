import { logWorkout } from '@/app/actions/student'
import ActionForm from '@/components/ActionForm'
import { Card, Empty, Field, Select, Title } from '@/components/ui'
import { requireStudent } from '@/lib/auth'
import { q } from '@/lib/db'
import { dateTime } from '@/lib/format'

export default async function Page() {
  const u = await requireStudent()
  const [workouts, exercises, logs] = await Promise.all([
    q(`SELECT * FROM hero.workouts WHERE user_id=$1 AND active ORDER BY created_at DESC`, [u.id]),
    q(`SELECT e.* FROM hero.exercises e JOIN hero.workouts w ON w.id=e.workout_id WHERE w.user_id=$1 AND w.active ORDER BY e.day,e.sort,e.id`, [u.id]),
    q(`SELECT l.*, w.title FROM hero.workout_logs l JOIN hero.workouts w ON w.id=l.workout_id WHERE l.user_id=$1 ORDER BY l.done_at DESC LIMIT 15`, [u.id]),
  ])
  return (
    <>
      <Title>Meus treinos</Title>
      {!workouts.length && <Empty>Nenhum programa ativo no momento.</Empty>}
      {workouts.map((w) => {
        const mine = exercises.filter((e) => e.workout_id === w.id)
        const days = [...new Set(mine.map((e) => e.day))]
        return (
          <Card key={w.id} title={w.title} className="mb-4">
            {w.objective && <p className="-mt-2 mb-3 text-sm text-slate-500">{w.objective}</p>}
            {!days.length && <Empty>Exercícios em preparação.</Empty>}
            {days.map((d) => (
              <details key={d} className="mb-2 rounded-xl border border-slate-200">
                <summary className="cursor-pointer p-4 font-bold text-navy">Treino {d}</summary>
                <div className="px-4 pb-4">
                  <ol className="divide-y">
                    {mine.filter((e) => e.day === d).map((e) => (
                      <li key={e.id} className="py-3">
                        <p className="font-bold">{e.name}</p>
                        <p className="text-sm text-slate-600">{e.sets} séries × {e.reps}{e.load && ` · carga ${e.load}`} · descanso {e.rest_seconds}s</p>
                        {e.notes && <p className="text-sm text-slate-500">{e.notes}</p>}
                        {e.video_url && <a href={e.video_url} target="_blank" rel="noreferrer" className="text-sm font-bold text-brand-dark">▶ Ver vídeo</a>}
                      </li>
                    ))}
                  </ol>
                  <ActionForm action={logWorkout} submit="Concluir treino" className="mt-3 grid gap-3 sm:grid-cols-[140px_1fr]">
                    <input type="hidden" name="workout_id" value={w.id} />
                    <input type="hidden" name="day" value={d} />
                    <Select label="Esforço (1–10)" name="effort" defaultValue="">
                      <option value="">—</option>
                      {Array.from({ length: 10 }, (_, i) => <option key={i}>{i + 1}</option>)}
                    </Select>
                    <Field label="Como foi?" name="note" />
                  </ActionForm>
                </div>
              </details>
            ))}
          </Card>
        )
      })}
      <Card title="Histórico">
        {logs.length ? (
          <ul className="divide-y text-sm">
            {logs.map((l) => <li key={l.id} className="py-2"><b>{l.title} — {l.day}</b><br />{dateTime(l.done_at)}{l.effort && ` · esforço ${l.effort}`}{l.note && ` · ${l.note}`}</li>)}
          </ul>
        ) : <Empty>Nenhum treino concluído ainda.</Empty>}
      </Card>
    </>
  )
}
