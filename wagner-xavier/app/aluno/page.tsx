import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const LEVEL_MAP: Record<string, string> = { BEGINNER: 'Iniciante', INTERMEDIATE: 'Intermediário', ADVANCED: 'Avançado' }

export default async function StudentDashboard() {
  const session = await getServerSession(authOptions)
  const userId = session!.user.id

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      workoutPlans: {
        where: { active: true },
        include: {
          workouts: {
            include: { exercises: { orderBy: { order: 'asc' } } },
            orderBy: { dayOfWeek: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
      progress: { orderBy: { date: 'desc' }, take: 1 },
      messages: {
        where: { read: false, senderId: { not: userId } },
        take: 5,
      },
      payments: {
        where: { status: { in: ['PENDING', 'OVERDUE'] } },
        take: 3,
        orderBy: { dueDate: 'asc' },
      },
    },
  })

  const activePlan = user?.workoutPlans[0]
  const today = new Date().getDay()
  const todayWorkout = activePlan?.workouts.find(w => w.dayOfWeek === today)
  const latestProgress = user?.progress[0]
  const unreadCount = user?.messages.length ?? 0

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white">
          Olá, {session!.user.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-dark-400 mt-1">{format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR })}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Plano Atual', value: activePlan?.title ?? 'Nenhum', icon: '💪', link: '/aluno/treinos' },
          { label: 'Nível', value: activePlan ? LEVEL_MAP[activePlan.level] : '–', icon: '🎯', link: '/aluno/treinos' },
          { label: 'Msgs Novas', value: unreadCount, icon: '💬', link: '/aluno/mensagens' },
          { label: 'Último Peso', value: latestProgress?.weight ? `${latestProgress.weight}kg` : '–', icon: '📊', link: '/aluno/progresso' },
        ].map(item => (
          <Link key={item.label} href={item.link} className="card hover:border-primary-500/50 transition-all group">
            <div className="text-3xl mb-2">{item.icon}</div>
            <div className="text-lg font-bold text-white group-hover:text-primary-400 transition-colors truncate">{item.value}</div>
            <div className="text-dark-400 text-sm">{item.label}</div>
          </Link>
        ))}
      </div>

      {/* Today's Workout */}
      <div className="card">
        <h2 className="text-xl font-bold text-white mb-4">
          {todayWorkout ? `Treino de Hoje: ${todayWorkout.name}` : 'Sem treino hoje – Descanso! 🛌'}
        </h2>

        {todayWorkout ? (
          <div className="space-y-3">
            {todayWorkout.exercises.map((ex, i) => (
              <div key={ex.id} className="flex items-start gap-4 bg-dark-900 rounded-lg p-4">
                <div className="w-8 h-8 bg-primary-500/20 text-primary-400 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-white">{ex.name}</span>
                    {ex.muscleGroup && (
                      <span className="bg-dark-700 text-dark-300 text-xs px-2 py-0.5 rounded">{ex.muscleGroup}</span>
                    )}
                  </div>
                  <div className="flex gap-4 mt-1 text-sm text-dark-400">
                    <span>💪 {ex.sets}x{ex.reps}</span>
                    <span>⏱ {ex.rest}s descanso</span>
                  </div>
                  {ex.notes && <p className="text-dark-500 text-xs mt-1">{ex.notes}</p>}
                  {ex.videoUrl && (
                    <a href={ex.videoUrl} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:text-primary-300 text-xs mt-1 inline-block">
                      ▶ Ver vídeo
                    </a>
                  )}
                </div>
              </div>
            ))}
            <Link href="/aluno/treinos" className="btn-primary w-full text-center block mt-4">
              Ver Plano Completo →
            </Link>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-dark-400 mb-4">Aproveite para recuperar e voltar mais forte!</p>
            <Link href="/aluno/treinos" className="btn-secondary text-sm">Ver todos os treinos</Link>
          </div>
        )}
      </div>

      {/* Payments warning */}
      {user?.payments && user.payments.length > 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
          <h3 className="font-bold text-yellow-400 mb-2">⚠️ Pagamentos Pendentes</h3>
          {user.payments.map(p => (
            <div key={p.id} className="flex justify-between text-sm py-1">
              <span className="text-dark-200">{p.description}</span>
              <span className="text-yellow-400 font-semibold">R$ {p.amount.toFixed(2)} · venc {format(p.dueDate, 'dd/MM')}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
