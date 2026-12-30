import Link from 'next/link'
import PostForm from '@/components/PostForm'
import { Badge, Card, Title } from '@/components/ui'
import { requireAdmin } from '@/lib/auth'
import { q } from '@/lib/db'

export default async function Page() {
  await requireAdmin()
  const posts = await q(`SELECT id,title,published,members_only FROM hero.posts ORDER BY published_on DESC,id DESC`)
  return (
    <>
      <Title sub="Blog e material exclusivo">Conteúdos</Title>
      <Card title="Publicações" className="mb-4">
        {posts.map((p) => (
          <Link key={p.id} href={`/admin/conteudos/${p.id}`} className="flex justify-between gap-3 border-b py-3 text-sm font-bold text-navy last:border-0">
            {p.title}
            <span>{!p.published ? <Badge tone="gray">Rascunho</Badge> : p.members_only ? <Badge tone="amber">Alunos</Badge> : <Badge tone="green">Público</Badge>}</span>
          </Link>
        ))}
      </Card>
      <Card title="Nova publicação"><PostForm /></Card>
    </>
  )
}
