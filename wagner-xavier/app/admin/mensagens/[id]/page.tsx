import Link from 'next/link'
import { notFound } from 'next/navigation'
import { replyStudent } from '@/app/actions/admin'
import ActionForm from '@/components/ActionForm'
import Chat from '@/components/Chat'
import { Area, Card, Title } from '@/components/ui'
import { requireAdmin } from '@/lib/auth'
import { one, q } from '@/lib/db'
import { isUuid } from '@/lib/form'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params
  if (!isUuid(id)) notFound()
  const u = await one(`SELECT name FROM hero.users WHERE id=$1 AND role='student'`, [id])
  if (!u) notFound()
  await q(`UPDATE hero.messages SET read_at=now() WHERE student_id=$1 AND NOT from_admin AND read_at IS NULL`, [id])
  const messages = await q(`SELECT * FROM (SELECT * FROM hero.messages WHERE student_id=$1 ORDER BY id DESC LIMIT 100) m ORDER BY id`, [id])
  return (
    <>
      <Title>{u.name}</Title>
      <Link href="/admin/mensagens" className="btn-ghost mb-4">← Conversas</Link>
      <Card>
        <Chat messages={messages} mineIsAdmin />
        <ActionForm action={replyStudent} submit="Enviar" className="mt-4 grid gap-3"><input type="hidden" name="user_id" value={id} /><Area label="Resposta" name="body" required /></ActionForm>
      </Card>
    </>
  )
}
