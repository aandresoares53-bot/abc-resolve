import Link from 'next/link'
import SiteHeader from '@/components/SiteHeader'
import { Title, Empty } from '@/components/ui'
import { q } from '@/lib/db'
import { day } from '@/lib/format'

export const metadata = { title: 'Blog' }
export const dynamic = 'force-dynamic'

export default async function Page() {
  const posts = await q(`SELECT slug,title,category,published_on FROM hero.posts WHERE published AND NOT members_only ORDER BY published_on DESC,id DESC`)
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <Title sub="Dicas, artigos e novidades">Blog</Title>
        {!posts.length && <Empty>Em breve.</Empty>}
        <div className="grid gap-4 sm:grid-cols-2">
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="card transition hover:border-brand">
              <p className="text-xs font-extrabold uppercase text-brand-dark">{p.category} · {day(p.published_on)}</p>
              <p className="mt-2 font-bold text-navy">{p.title}</p>
            </Link>
          ))}
        </div>
      </main>
    </>
  )
}
