import Link from 'next/link'
import { Badge, Empty, Title } from '@/components/ui'
import { requireStudent } from '@/lib/auth'
import { q } from '@/lib/db'

export default async function Page() {
  await requireStudent()
  const posts = await q(`SELECT slug,title,category,members_only FROM hero.posts WHERE published ORDER BY published_on DESC,id DESC`)
  return (
    <>
      <Title sub="Artigos e materiais do Wagner">Conteúdos</Title>
      {!posts.length && <Empty>Em breve.</Empty>}
      <div className="grid gap-3 sm:grid-cols-2">
        {posts.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="card hover:border-brand">
            <p className="text-xs font-extrabold uppercase text-brand-dark">{p.category} {p.members_only && <Badge tone="amber">Exclusivo</Badge>}</p>
            <p className="mt-2 font-bold text-navy">{p.title}</p>
          </Link>
        ))}
      </div>
    </>
  )
}
