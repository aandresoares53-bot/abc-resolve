import { toggleLead } from '@/app/actions/admin'
import { Badge, Card, Empty, Title } from '@/components/ui'
import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'
import { dateTime } from '@/lib/format'

export default async function Page() {
  await requireAdmin()
  const rows = await q(`SELECT * FROM hero.leads ORDER BY handled, created_at DESC LIMIT 200`)
  return (
    <>
      <Title sub="Mensagens enviadas pelo formulário do site">Contatos do site</Title>
      <Card>
        {rows.length ? rows.map((r) => (
          <form key={r.id} action={toggleLead} className="border-b py-3 text-sm last:border-0">
            <input type="hidden" name="id" value={r.id} />
            <p><b>{r.name}</b> · {r.contact} {r.handled && <Badge tone="green">Respondido</Badge>}</p>
            <p className="whitespace-pre-wrap break-words text-slate-600">{r.message}</p>
            <p className="mt-1 text-xs text-slate-400">{dateTime(r.created_at)}</p>
            <button className="btn-ghost mt-2">{r.handled ? 'Reabrir' : 'Marcar como respondido'}</button>
          </form>
        )) : <Empty>Nenhum contato ainda.</Empty>}
      </Card>
    </>
  )
}
