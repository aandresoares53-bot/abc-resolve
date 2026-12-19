import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { StudentMessagesClient } from '@/components/student/StudentMessagesClient'

export default async function StudentMensagensPage() {
  const session = await getServerSession(authOptions)
  const userId = session!.user.id

  const admin = await prisma.user.findFirst({
    where: { role: 'ADMIN' },
    select: { id: true, name: true },
  })

  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { senderId: userId, receiverId: admin?.id },
        { senderId: admin?.id, receiverId: userId },
      ],
    },
    orderBy: { createdAt: 'asc' },
    include: {
      sender: { select: { id: true, name: true, role: true } },
    },
  })

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-3xl font-black text-white">Mensagens</h1>
        <p className="text-dark-400">Fale diretamente com Wagner Xavier</p>
      </div>

      <StudentMessagesClient
        messages={messages}
        adminId={admin?.id ?? ''}
        adminName={admin?.name ?? 'Wagner Xavier'}
        userId={userId}
      />
    </div>
  )
}
