import Link from 'next/link'
import { approveStudent } from '@/app/actions/admin'
import { Card, Empty, Stat, Title } from '@/components/ui'
import { requireAdmin } from '@/lib/auth'
import { one, q } from '@/lib/db'
import { brl, dateTime, todaySP } from '@/lib/format'

export default async function Page() {
  await requireAdmin()
  const [s, pending, logs] = await Promise.all([
    one(`SELECT
      (SELECT count(*)::int FROM hero.users WHERE role='student' AND status='active') active,
      (SELECT count(*)::int FROM hero.messages WHERE NOT from_admin AND read_at IS NULL) unread,
      (SELECT count(*)::int FROM hero.leads WHERE NOT handled) leads,
      (SELECT coalesce(sum(amount_cents),0)::int FROM hero.payments WHERE date_trunc('month', paid_at AT TIME ZONE 'America/Sao_Paulo') = date_trunc('month', $1::date)) revenue,
      (SELECT coalesce(sum(amount_cents),0)::int FROM hero.payments WHERE paid_at IS NULL AND due_date < $1::date) overdue,
      (SELECT count(*)::int FROM hero.workout_logs WHERE done_at > now() - interval '7 days') trainings`, [todaySP()]),
    q(`SELECT id,name,email,goal FROM hero.users WHERE status='pending' ORDER BY created_at`),
    q(`SELECT l.id,l.day,l.done_at,l.effort,l.note,u.id uid,u.name,w.title FROM hero.workout_logs l
       JOIN hero.users u ON u.id=l.user_id JOIN hero.workouts w ON w.id=l.workout_id ORDER BY l.done_at DESC LIMIT 8`),
  ])
  return (
    <>
      <Title sub="Visão geral do negócio">Painel</Title>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat label="Alunos ativos" value={s.active} href="/admin/alunos" />
        <Stat label="Treinos (7 dias)" value={s.trainings} />
        <Stat label="Mensagens novas" value={s.unread} href="/admin/mensagens" />
        <Stat label="Recebido no mês" value={brl(s.revenue)} href="/admin/financeiro" />
        <Stat label="Em atraso" value={brl(s.overdue)} href="/admin/financeiro" />
        <Stat label="Contatos a responder" value={s.leads} href="/admin/leads" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title={`Cadastros aguardando aprovação (${pending.length})`}>
          {pending.length ? pending.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 border-b py-3 last:border-0">
              <Link href={`/admin/alunos/${p.id}`} className="min-w-0 text-sm"><b>{p.name}</b><br /><span className="block truncate text-slate-500">{p.email} {p.goal && `· ${p.goal}`}</span></Link>
              <form action={approveStudent}><input type="hidden" name="user_id" value={p.id} /><button className="btn">Aprovar</button></form>
            </div>
          )) : <Empty>Nada pendente.</Empty>}
        </Card>
        <Card title="Atividade recente">
          {logs.length ? logs.map((l) => (
            <Link key={l.id} href={`/admin/alunos/${l.uid}`} className="block border-b py-2 text-sm last:border-0">
              <b>{l.name}</b> concluiu {l.title} — {l.day}<br /><span className="text-slate-500">{dateTime(l.done_at)}{l.effort && ` · esforço ${l.effort}`}{l.note && ` · ${l.note}`}</span>
            </Link>
          )) : <Empty>Nenhum treino registrado ainda.</Empty>}
        </Card>
      </div>
    </>
  )
}
