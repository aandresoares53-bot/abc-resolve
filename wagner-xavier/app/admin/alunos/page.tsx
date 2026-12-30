import Link from 'next/link'
import { Card, Empty, StatusBadge, Title } from '@/components/ui'
import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin()
  const term = String((await searchParams).q ?? '').slice(0, 100)
  const rows = await q(`SELECT u.id,u.name,u.email,u.status,p.name plan FROM hero.users u LEFT JOIN hero.plans p ON p.id=u.plan_id
    WHERE u.role='student' AND ($1='' OR position(lower($1) in lower(u.name || ' ' || u.email)) > 0) ORDER BY u.name`, [term])
  return (
    <>
      <Title>Alunos</Title>
      <div className="mb-4 flex flex-wrap gap-2">
        <form className="flex flex-1 gap-2"><input className="input min-w-0" name="q" defaultValue={term} placeholder="Buscar por nome ou e-mail" /><button className="btn-ghost">Buscar</button></form>
        <Link href="/admin/alunos/novo" className="btn">Novo aluno</Link>
      </div>
      <Card>
        {rows.length ? (
          <ul className="divide-y">
            {rows.map((r) => (
              <li key={r.id}>
                <Link href={`/admin/alunos/${r.id}`} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="min-w-0"><b>{r.name}</b><span className="block truncate text-slate-500">{r.email}{r.plan && ` · ${r.plan}`}</span></span>
                  <StatusBadge status={r.status} />
                </Link>
              </li>
            ))}
          </ul>
        ) : <Empty>Nenhum aluno encontrado.</Empty>}
      </Card>
    </>
  )
}
