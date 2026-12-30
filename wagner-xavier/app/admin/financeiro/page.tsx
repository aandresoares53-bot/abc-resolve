import Link from 'next/link'
import { addPayment, togglePaid } from '@/app/actions/admin'
import ActionForm from '@/components/ActionForm'
import { Card, Empty, Field, PayBadge, Select, Title } from '@/components/ui'
import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { brl, day, todaySP } from '@/lib/format'

export default async function Page() {
  await requireAdmin()
  const [rows, students] = await Promise.all([
    q(`SELECT p.*,u.name FROM hero.payments p JOIN hero.users u ON u.id=p.user_id ORDER BY (p.paid_at IS NOT NULL), p.due_date LIMIT 200`),
    q(`SELECT id,name FROM hero.users WHERE role='student' ORDER BY name`),
  ])
  return (
    <>
      <Title sub="Controle de mensalidades">Financeiro</Title>
      <Card title="Nova cobrança" className="mb-4">
        <ActionForm action={addPayment} submit="Lançar cobrança" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Select label="Aluno" name="user_id" defaultValue="" required><option value="" disabled>Selecione</option>{students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
          <Field label="Descrição" name="description" required />
          <Field label="Valor (R$)" name="amount" inputMode="decimal" required />
          <Field label="Vencimento" name="due_date" type="date" defaultValue={todaySP()} required />
        </ActionForm>
      </Card>
      <Card title="Cobranças">
        {rows.length ? rows.map((p) => (
          <form key={p.id} action={togglePaid} className="flex flex-wrap items-center justify-between gap-2 border-b py-3 text-sm">
            <input type="hidden" name="id" value={p.id} />
            <span><Link href={`/admin/alunos/${p.user_id}`} className="font-bold text-navy">{p.name}</Link><br />{p.description} · {brl(p.amount_cents)} · {day(p.due_date)}</span>
            <span className="flex items-center gap-2"><PayBadge paid={p.paid_at} due={p.due_date} today={todaySP()} /><button className="btn-ghost">{p.paid_at ? 'Desfazer' : 'Dar baixa'}</button></span>
          </form>
        )) : <Empty>Nenhuma cobrança.</Empty>}
      </Card>
    </>
  )
}
