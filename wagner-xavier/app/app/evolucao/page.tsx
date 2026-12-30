import { addMeasurement } from '@/app/actions/student'
import ActionForm from '@/components/ActionForm'
import { MeasureFields, MeasureTable } from '@/components/Measures'
import WeightChart from '@/components/WeightChart'
import { Card, Title } from '@/components/ui'
import { requireStudent } from '@/lib/auth'
import { q } from '@/lib/db'

export default async function Page() {
  const u = await requireStudent()
  const rows = await q(`SELECT * FROM hero.measurements WHERE user_id=$1 ORDER BY taken_on DESC,id DESC`, [u.id])
  return (
    <>
      <Title>Minha evolução</Title>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Peso"><WeightChart data={rows} /></Card>
        <Card title="Nova medição">
          <ActionForm action={addMeasurement} submit="Registrar" className="grid grid-cols-2 gap-3 sm:grid-cols-4"><MeasureFields /></ActionForm>
        </Card>
      </div>
      <Card title="Histórico" className="mt-4"><MeasureTable rows={rows} /></Card>
    </>
  )
}
