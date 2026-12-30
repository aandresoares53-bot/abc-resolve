import { savePlan } from '@/app/actions/admin'
import ActionForm from '@/components/ActionForm'
import { Badge, Card, Field, Title } from '@/components/ui'
import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { brl } from '@/lib/format'

function PlanForm({ p }: { p?: any }) {
  return (
    <ActionForm action={savePlan} submit={p ? 'Salvar' : 'Criar plano'}>
      {p && <input type="hidden" name="id" value={p.id} />}
      <Field label="Nome" name="name" defaultValue={p?.name} required />
      <Field label="Categoria" name="category" defaultValue={p?.category ?? 'Consultoria'} required />
      <Field label="Preço (R$)" name="price" inputMode="decimal" defaultValue={p ? (p.price_cents / 100).toFixed(2).replace('.', ',') : ''} required />
      <Field label="Descrição" name="description" defaultValue={p?.description} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> Visível no site</label>
    </ActionForm>
  )
}

export default async function Page() {
  await requireAdmin()
  const plans = await q(`SELECT * FROM hero.plans ORDER BY sort,id`)
  return (
    <>
      <Title sub="Os planos ativos aparecem no site">Planos</Title>
      {plans.map((p) => (
        <details key={p.id} className="card mb-2">
          <summary className="cursor-pointer text-sm font-bold text-navy">{p.name} — {brl(p.price_cents)} {!p.active && <Badge tone="gray">Oculto</Badge>}</summary>
          <div className="mt-4"><PlanForm p={p} /></div>
        </details>
      ))}
      <Card title="Novo plano" className="mt-4 max-w-xl"><PlanForm /></Card>
    </>
  )
}
