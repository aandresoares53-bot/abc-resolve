import { createStudent } from '@/app/actions/admin'
import ActionForm from '@/components/ActionForm'
import { Card, Field, Select, Title } from '@/components/ui'
import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'

export default async function Page() {
  await requireAdmin()
  const plans = await q(`SELECT id,name FROM hero.plans WHERE active ORDER BY sort,id`)
  return (
    <>
      <Title>Novo aluno</Title>
      <Card className="max-w-xl">
        <ActionForm action={createStudent} submit="Criar aluno">
          <Field label="Nome" name="name" required />
          <Field label="E-mail" name="email" type="email" required />
          <Field label="WhatsApp" name="phone" type="tel" />
          <Field label="Objetivo" name="goal" />
          <Select label="Plano" name="plan_id"><option value="">Sem plano</option>{plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
          <Field label="Senha provisória" name="password" type="text" autoComplete="off" minLength={8} required />
        </ActionForm>
      </Card>
    </>
  )
}
