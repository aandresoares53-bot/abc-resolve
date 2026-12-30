import { sendToCoach } from '@/app/actions/student'
import ActionForm from '@/components/ActionForm'
import Chat from '@/components/Chat'
import { Area, Card, Title } from '@/components/ui'
import { requireStudent } from '@/lib/auth'
import { q } from '@/lib/db'

export default async function Page() {
  const u = await requireStudent()
  await q(`UPDATE hero.messages SET read_at=now() WHERE student_id=$1 AND from_admin AND read_at IS NULL`, [u.id])
  const messages = await q(`SELECT * FROM (SELECT * FROM hero.messages WHERE student_id=$1 ORDER BY id DESC LIMIT 100) m ORDER BY id`, [u.id])
  return (
    <>
      <Title sub="Conversa privada com o seu treinador">Mensagens</Title>
      <Card>
        <Chat messages={messages} mineIsAdmin={false} />
        <ActionForm action={sendToCoach} submit="Enviar" className="mt-4 grid gap-3"><Area label="Sua mensagem" name="body" required /></ActionForm>
      </Card>
    </>
  )
}
