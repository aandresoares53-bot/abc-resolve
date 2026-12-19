import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const LEVEL_MAP: Record<string, string> = { BEGINNER: 'Iniciante', INTERMEDIATE: 'Intermediário', ADVANCED: 'Avançado' }

export default async function StudentWorkoutsPage() {
  const session = await getServerSession(authOptions)

  const plans = await prisma.workoutPlan.findMany({
    where: { userId: session!.user.id },
    include: {
      workouts: {
        include: { exercises: { orderBy: { order: 'asc' } } },
        orderBy: { dayOfWeek: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  if (plans.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-black text-white">Meus Treinos</h1>
        <div className="card text-center py-20">
          <div className="text-6xl mb-4">💪</div>
          <p className="text-dark-300 text-lg font-semibold mb-2">Seu plano está sendo preparado!</p>
          <p className="text-dark-500">Wagner está montando seu treino personalizado. Em breve estará disponível aqui.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-black text-white">Meus Treinos</h1>

      {plans.map(plan => (
        <div key={plan.id} className="space-y-5">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-2xl font-black text-white">{plan.title}</h2>
                {plan.active && <span className="bg-green-500/20 text-green-400 text-xs px-2 py-0.5 rounded font-medium">Ativo</span>}
              </div>
              {plan.objective && <p className="text-dark-400 text-sm">{plan.objective}</p>}
            </div>
            <div className="flex gap-3 text-sm">
              <span className="bg-dark-800 border border-dark-700 px-3 py-1 rounded-full text-dark-300">{LEVEL_MAP[plan.level]}</span>
              <span className="bg-dark-800 border border-dark-700 px-3 py-1 rounded-full text-dark-300">{plan.duration} semanas</span>
            </div>
          </div>

          {plan.description && (
            <div className="bg-primary-500/5 border border-primary-500/20 rounded-xl p-4 text-dark-300 text-sm">
              {plan.description}
            </div>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {plan.workouts.map(workout => (
              <div key={workout.id} className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-white text-lg">{workout.name}</h3>
                  <span className="bg-primary-500/20 text-primary-400 text-xs px-2 py-1 rounded font-medium">
                    {DAYS[workout.dayOfWeek]}
                  </span>
                </div>

                <div className="space-y-2">
                  {workout.exercises.map((ex, i) => (
                    <div key={ex.id} className="border-b border-dark-700 pb-3 last:border-0 last:pb-0">
                      <div className="flex items-start gap-2">
                        <span className="text-primary-500 font-bold text-sm w-5 flex-shrink-0">{i + 1}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-semibold">{ex.name}</p>
                          <div className="flex gap-3 text-xs text-dark-400 mt-0.5">
                            <span>{ex.sets}x{ex.reps}</span>
                            <span>{ex.rest}s</span>
                            {ex.muscleGroup && <span>{ex.muscleGroup}</span>}
                          </div>
                          {ex.notes && <p className="text-dark-500 text-xs mt-1 italic">{ex.notes}</p>}
                          {ex.videoUrl && (
                            <a href={ex.videoUrl} target="_blank" rel="noopener noreferrer"
                              className="text-primary-400 hover:text-primary-300 text-xs mt-0.5 inline-flex items-center gap-1">
                              ▶ Ver execução
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
