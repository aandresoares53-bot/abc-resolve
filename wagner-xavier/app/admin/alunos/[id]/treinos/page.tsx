import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { WorkoutPlanCard } from '@/components/admin/WorkoutPlanCard'

export default async function AlunoTreinosPage({ params }: { params: { id: string } }) {
  const aluno = await prisma.user.findUnique({
    where: { id: params.id },
    include: {
      workoutPlans: {
        include: {
          workouts: {
            include: { exercises: { orderBy: { order: 'asc' } } },
            orderBy: { dayOfWeek: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!aluno) notFound()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={`/admin/alunos/${aluno.id}`} className="text-dark-400 hover:text-white">← Voltar</Link>
          <div>
            <h1 className="text-3xl font-black text-white">Treinos de {aluno.name}</h1>
            <p className="text-dark-400">{aluno.email}</p>
          </div>
        </div>
        <Link href={`/admin/alunos/${aluno.id}/treinos/novo`} className="btn-primary">
          + Novo Plano
        </Link>
      </div>

      {aluno.workoutPlans.length === 0 ? (
        <div className="card text-center py-16">
          <div className="text-5xl mb-4">💪</div>
          <p className="text-dark-400 mb-4">Nenhum plano de treino cadastrado ainda.</p>
          <Link href={`/admin/alunos/${aluno.id}/treinos/novo`} className="btn-primary">
            Criar Primeiro Plano
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {aluno.workoutPlans.map(plan => (
            <WorkoutPlanCard key={plan.id} plan={plan} alunoId={aluno.id} />
          ))}
        </div>
      )}
    </div>
  )
}
