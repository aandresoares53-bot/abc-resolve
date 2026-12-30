import Link from 'next/link'
import { notFound } from 'next/navigation'
import PostForm from '@/components/PostForm'
import { Card, Title } from '@/components/ui'
import { requireAdmin } from '@/lib/auth'
import { one } from '@/lib/db'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const id = Number((await params).id)
  const p = Number.isSafeInteger(id) && id > 0 && id <= 2_000_000_000 ? await one(`SELECT * FROM hero.posts WHERE id=$1`, [id]) : undefined
  if (!p) notFound()
  return (
    <>
      <Title>Editar publicação</Title>
      <Link href="/admin/conteudos" className="btn-ghost mb-4">← Voltar</Link>
      <Card><PostForm p={p} /></Card>
    </>
  )
}
