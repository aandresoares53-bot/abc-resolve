import { Card, Empty, PayBadge, Title } from '@/components/ui'
import { requireStudent } from '@/lib/auth'
import { one, q } from '@/lib/db'
import { brl, day, todaySP, wa } from '@/lib/format'

export default async function Page() {
  const u = await requireStudent()
  const plan = u.plan_id ? await one(`SELECT * FROM hero.plans WHERE id=$1`, [u.plan_id]) : null
  const payments = await q(`SELECT * FROM hero.payments WHERE user_id=$1 ORDER BY due_date DESC,id DESC`, [u.id])
  return (
    <>
      <Title>Financeiro</Title>
      <Card title="Seu plano" className="mb-4">
        {plan ? <p className="font-bold">{plan.name} — {brl(plan.price_cents)}</p> : <p className="text-sm text-slate-500">Nenhum plano vinculado.</p>}
        <a className="btn mt-3" href={wa(`Olá Wagner! Sou ${u.name} e quero falar sobre meu plano/pagamento.`)}>Falar sobre pagamento</a>
      </Card>
      <Card title="Cobranças">
        {payments.length ? (
          <ul className="divide-y">
            {payments.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span><b>{p.description}</b><br />{brl(p.amount_cents)} · vence {day(p.due_date)}</span>
                <PayBadge paid={p.paid_at} due={p.due_date} today={todaySP()} />
              </li>
            ))}
          </ul>
        ) : <Empty>Nenhuma cobrança lançada.</Empty>}
      </Card>
    </>
  )
}
