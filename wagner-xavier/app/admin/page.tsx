import { prisma } from '@/lib/prisma'
import { DashboardCard } from '@/components/admin/DashboardCard'
import { RecentStudents } from '@/components/admin/RecentStudents'
import { RecentMessages } from '@/components/admin/RecentMessages'

export default async function AdminDashboard() {
  const [totalStudents, activePlans, pendingMessages, pendingPayments] = await Promise.all([
    prisma.user.count({ where: { role: 'STUDENT', active: true } }),
    prisma.workoutPlan.count({ where: { active: true } }),
    prisma.message.count({ where: { read: false } }),
    prisma.payment.count({ where: { status: 'PENDING' } }),
  ])

  const recentStudents = await prisma.user.findMany({
    where: { role: 'STUDENT' },
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: { id: true, name: true, email: true, goal: true, createdAt: true, active: true },
  })

  const recentMessages = await prisma.message.findMany({
    where: { receiverId: { not: undefined }, read: false },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: { sender: { select: { name: true, email: true } } },
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white">Dashboard</h1>
        <p className="text-dark-400 mt-1">Visão geral da sua plataforma</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <DashboardCard
          title="Alunos Ativos"
          value={totalStudents}
          icon="👥"
          color="text-blue-400"
          bg="bg-blue-500/10"
        />
        <DashboardCard
          title="Planos Ativos"
          value={activePlans}
          icon="💪"
          color="text-primary-400"
          bg="bg-primary-500/10"
        />
        <DashboardCard
          title="Msgs Não Lidas"
          value={pendingMessages}
          icon="💬"
          color="text-green-400"
          bg="bg-green-500/10"
        />
        <DashboardCard
          title="Pagamentos"
          value={pendingPayments}
          icon="💰"
          color="text-yellow-400"
          bg="bg-yellow-500/10"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <RecentStudents students={recentStudents} />
        <RecentMessages messages={recentMessages} />
      </div>
    </div>
  )
}
