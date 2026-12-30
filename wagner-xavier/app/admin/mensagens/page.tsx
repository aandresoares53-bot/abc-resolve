import Link from 'next/link'
import { Badge, Card, Empty, Title } from '@/components/ui'
import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'

export default async function Page() {
  await requireAdmin()
  const rows = await q(`SELECT u.id,u.name,
      (SELECT body FROM hero.messages WHERE student_id=u.id ORDER BY id DESC LIMIT 1) last,
      (SELECT count(*)::int FROM hero.messages WHERE student_id=u.id AND NOT from_admin AND read_at IS NULL) unread,
      (SELECT max(id) FROM hero.messages WHERE student_id=u.id) latest
    FROM hero.users u WHERE u.role='student' AND u.status='active' ORDER BY latest DESC NULLS LAST, u.name`)
  return (
    <>
      <Title>Mensagens</Title>
      <Card>
        {rows.length ? rows.map((r) => (
          <Link key={r.id} href={`/admin/mensagens/${r.id}`} className="flex items-center justify-between gap-3 border-b py-3 text-sm last:border-0">
            <span className="min-w-0"><b>{r.name}</b><span className="block truncate text-slate-500">{r.last ?? 'Iniciar conversa'}</span></span>
            {r.unread > 0 && <Badge tone="red">{r.unread}</Badge>}
          </Link>
        )) : <Empty>Nenhum aluno ativo.</Empty>}
      </Card>
    </>
  )
}
