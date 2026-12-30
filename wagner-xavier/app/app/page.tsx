import Link from 'next/link'
import WeightChart from '@/components/WeightChart'
import { Card, Stat, Title, Empty } from '@/components/ui'
import { requireStudent } from '@/lib/auth'
import { one, q } from '@/lib/db'
import { brl, day, todaySP } from '@/lib/format'

export default async function Page() {
  const u = await requireStudent()
  const [stats, workouts, weights, due] = await Promise.all([
    one(`SELECT
      (SELECT count(*)::int FROM hero.workout_logs WHERE user_id=$1 AND done_at > now() - interval '7 days') week,
      (SELECT count(*)::int FROM hero.workout_logs WHERE user_id=$1) total,
      (SELECT count(*)::int FROM hero.messages WHERE student_id=$1 AND from_admin AND read_at IS NULL) unread`, [u.id]),
    q(`SELECT id,title,objective FROM hero.workouts WHERE user_id=$1 AND active ORDER BY created_at DESC`, [u.id]),
    q(`SELECT taken_on,weight FROM hero.measurements WHERE user_id=$1 ORDER BY taken_on,id`, [u.id]),
    one(`SELECT description,amount_cents,due_date FROM hero.payments WHERE user_id=$1 AND paid_at IS NULL ORDER BY due_date LIMIT 1`, [u.id]),
  ])
  return (
    <>
      <Title sub="Seja o herói da sua jornada.">Olá, {u.name.split(' ')[0]}!</Title>
      {due && due.due_date <= todaySP() && (
        <Link href="/app/financeiro" className="mb-4 block rounded-xl bg-amber-100 p-4 text-sm font-semibold text-amber-900">
          {due.description}: {brl(due.amount_cents)} — vencimento em {day(due.due_date)}.
        </Link>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat label="Treinos (7 dias)" value={stats.week} href="/app/treinos" />
        <Stat label="Treinos no total" value={stats.total} href="/app/treinos" />
        <Stat label="Mensagens novas" value={stats.unread} href="/app/mensagens" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Programas ativos">
          {workouts.length ? workouts.map((w) => (
            <Link key={w.id} href="/app/treinos" className="mb-2 block rounded-xl bg-slate-50 p-3">
              <p className="font-bold text-navy">{w.title}</p><p className="text-sm text-slate-500">{w.objective}</p>
            </Link>
          )) : <Empty>Seu treinador ainda não publicou um programa.</Empty>}
        </Card>
        <Card title="Seu peso"><WeightChart data={weights} /></Card>
      </div>
    </>
  )
}
