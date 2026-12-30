import Link from 'next/link'
import { notFound } from 'next/navigation'
import { addPayment, addStudentMeasurement, createWorkout, deleteStudent, resetPassword, togglePaid, updateStudent } from '@/app/actions/admin'
import ActionForm from '@/components/ActionForm'
import { MeasureFields, MeasureTable } from '@/components/Measures'
import WeightChart from '@/components/WeightChart'
import { Area, Badge, Card, Empty, Field, PayBadge, Select, StatusBadge, Title } from '@/components/ui'
import { requireAdmin } from '@/lib/auth'
import { one, q } from '@/lib/db'
import { brl, day, todaySP } from '@/lib/format'
import { isUuid } from '@/lib/form'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params
  if (!isUuid(id)) notFound()
  const u = await one(`SELECT * FROM hero.users WHERE id=$1 AND role='student'`, [id])
  if (!u) notFound()
  const [plans, workouts, measures, payments] = await Promise.all([
    q(`SELECT id,name FROM hero.plans ORDER BY sort,id`),
    q(`SELECT id,title,active FROM hero.workouts WHERE user_id=$1 ORDER BY created_at DESC`, [id]),
    q(`SELECT * FROM hero.measurements WHERE user_id=$1 ORDER BY taken_on DESC,id DESC`, [id]),
    q(`SELECT * FROM hero.payments WHERE user_id=$1 ORDER BY due_date DESC,id DESC`, [id]),
  ])
  const hidden = <input type="hidden" name="user_id" value={id} />
  return (
    <>
      <Title sub={u.email}>{u.name} <StatusBadge status={u.status} /></Title>
      <Link href={`/admin/mensagens/${id}`} className="btn-ghost mb-4">Enviar mensagem</Link>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Cadastro">
          <ActionForm action={updateStudent} submit="Salvar">
            {hidden}
            <Select label="Situação" name="status" defaultValue={u.status}><option value="active">Ativo</option><option value="pending">Pendente</option><option value="blocked">Bloqueado</option></Select>
            <Select label="Plano" name="plan_id" defaultValue={u.plan_id ?? ''}><option value="">Sem plano</option>{plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
            <Field label="WhatsApp" name="phone" defaultValue={u.phone} />
            <Field label="Objetivo" name="goal" defaultValue={u.goal} />
            <Area label="Anotações privadas (o aluno não vê)" name="notes" defaultValue={u.notes} />
          </ActionForm>
        </Card>
        <Card title="Programas de treino">
          {workouts.length ? workouts.map((w) => (
            <Link key={w.id} href={`/admin/treinos/${w.id}`} className="mb-2 flex justify-between rounded-xl bg-slate-50 p-3 text-sm font-bold text-navy">
              {w.title}<Badge tone={w.active ? 'green' : 'gray'}>{w.active ? 'Ativo' : 'Arquivado'}</Badge>
            </Link>
          )) : <Empty>Nenhum programa.</Empty>}
          <ActionForm action={createWorkout} submit="Criar programa" className="mt-4 grid gap-3">
            {hidden}
            <Field label="Título" name="title" placeholder="Ex.: Hipertrofia — Fase 1" required />
            <Field label="Objetivo" name="objective" />
          </ActionForm>
        </Card>
        <Card title="Cobranças">
          {payments.map((p) => (
            <form key={p.id} action={togglePaid} className="flex flex-wrap items-center justify-between gap-2 border-b py-2 text-sm">
              <input type="hidden" name="id" value={p.id} />
              <span><b>{p.description}</b><br />{brl(p.amount_cents)} · {day(p.due_date)}</span>
              <span className="flex items-center gap-2"><PayBadge paid={p.paid_at} due={p.due_date} today={todaySP()} /><button className="btn-ghost">{p.paid_at ? 'Desfazer' : 'Dar baixa'}</button></span>
            </form>
          ))}
          <ActionForm action={addPayment} submit="Lançar cobrança" className="mt-4 grid gap-3 sm:grid-cols-2">
            {hidden}
            <Field label="Descrição" name="description" className="sm:col-span-2" required />
            <Field label="Valor (R$)" name="amount" inputMode="decimal" required />
            <Field label="Vencimento" name="due_date" type="date" defaultValue={todaySP()} required />
          </ActionForm>
        </Card>
        <Card title="Nova avaliação">
          <ActionForm action={addStudentMeasurement} submit="Registrar" className="grid grid-cols-2 gap-3 sm:grid-cols-4">{hidden}<MeasureFields /></ActionForm>
        </Card>
      </div>
      <Card title="Evolução" className="mt-4"><WeightChart data={measures} /><div className="mt-4"><MeasureTable rows={measures} /></div></Card>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Redefinir senha">
          <ActionForm action={resetPassword} submit="Redefinir">{hidden}<Field label="Nova senha provisória" name="password" autoComplete="off" minLength={8} required /></ActionForm>
        </Card>
        <Card title="Excluir aluno">
          <p className="mb-3 text-sm text-slate-500">Apaga o aluno e todo o histórico. Não pode ser desfeito.</p>
          <ActionForm action={deleteStudent} submit="Excluir definitivamente" buttonClass="btn !bg-red-700">{hidden}<Field label="Digite EXCLUIR" name="confirm" autoComplete="off" required /></ActionForm>
        </Card>
      </div>
    </>
  )
}
