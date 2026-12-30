import Link from 'next/link'
import { notFound } from 'next/navigation'
import SiteHeader from '@/components/SiteHeader'
import { getUser } from '@/lib/auth'
import { one } from '@/lib/db'
import { day } from '@/lib/format'

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = await one(`SELECT * FROM hero.posts WHERE slug=$1 AND published`, [slug])
  if (!p) notFound()
  const user = await getUser()
  if (p.members_only && !user) notFound()
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <p className="text-xs font-extrabold uppercase text-brand-dark">{p.category} · {day(p.published_on)}</p>
        <h1 className="mt-2 text-3xl font-extrabold text-navy">{p.title}</h1>
        <article className="mt-6 whitespace-pre-line break-words leading-relaxed text-slate-700">{p.body}</article>
        <p className="mt-10"><Link href={user ? '/app/conteudos' : '/blog'} className="font-bold text-navy">← Voltar</Link></p>
      </main>
    </>
  )
}
