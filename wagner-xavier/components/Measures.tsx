import { day } from '@/lib/format'
import { Area, Empty, Field } from './ui'

export const MEASURES = [['weight', 'Peso (kg)'], ['body_fat', 'Gordura (%)'], ['chest', 'Peito (cm)'], ['waist', 'Cintura (cm)'], ['hip', 'Quadril (cm)'], ['arm', 'Braço (cm)'], ['thigh', 'Coxa (cm)']] as const

export const MeasureFields = () => (
  <>
    {MEASURES.map(([k, l]) => <Field key={k} name={k} label={l} inputMode="decimal" />)}
    <Area name="note" label="Observação" className="col-span-full" rows={2} />
  </>
)

export function MeasureTable({ rows }: { rows: any[] }) {
  if (!rows.length) return <Empty>Nenhuma avaliação registrada.</Empty>
  return (
    <div className="overflow-x-auto">
      <table className="table">
        <thead><tr><th>Data</th>{MEASURES.map(([k, l]) => <th key={k}>{l}</th>)}<th>Obs.</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}><td>{day(r.taken_on)}</td>{MEASURES.map(([k]) => <td key={k}>{r[k] ?? '—'}</td>)}<td className="!whitespace-normal">{r.note}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
