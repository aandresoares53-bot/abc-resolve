import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { MessagesClient } from '@/components/admin/MessagesClient'

export default async function MensagensPage() {
  const session = await getServerSession(authOptions)!

  const students = await prisma.user.findMany({
    where: { role: 'STUDENT', active: true },
    select: { id: true, name: true, email: true },
    orderBy: { name: 'asc' },
  })

  const messages = await prisma.message.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      sender: { select: { id: true, name: true, role: true } },
      receiver: { select: { id: true, name: true, role: true } },
    },
  })

  return (
    <div className="space-y-6 h-full">
      <div>
        <h1 className="text-3xl font-black text-white">Mensagens</h1>
        <p className="text-dark-400 mt-1">Comunicação com seus alunos</p>
      </div>
      <MessagesClient
        students={students}
        messages={messages}
        adminId={session!.user.id}
      />
    </div>
  )
}
