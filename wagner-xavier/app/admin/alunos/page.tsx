import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default async function AlunosPage() {
  const alunos = await prisma.user.findMany({
    where: { role: 'STUDENT' },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { workoutPlans: true, progress: true } },
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white">Alunos</h1>
          <p className="text-dark-400 mt-1">{alunos.length} alunos cadastrados</p>
        </div>
        <Link href="/admin/alunos/novo" className="btn-primary">
          + Novo Aluno
        </Link>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-700 bg-dark-900">
                <th className="text-left text-dark-400 font-medium text-sm px-6 py-4">Aluno</th>
                <th className="text-left text-dark-400 font-medium text-sm px-6 py-4">Objetivo</th>
                <th className="text-left text-dark-400 font-medium text-sm px-6 py-4">Planos</th>
                <th className="text-left text-dark-400 font-medium text-sm px-6 py-4">Registros</th>
                <th className="text-left text-dark-400 font-medium text-sm px-6 py-4">Cadastro</th>
                <th className="text-left text-dark-400 font-medium text-sm px-6 py-4">Status</th>
                <th className="text-left text-dark-400 font-medium text-sm px-6 py-4">Ações</th>
              </tr>
            </thead>
            <tbody>
              {alunos.map(aluno => (
                <tr key={aluno.id} className="border-b border-dark-800 hover:bg-dark-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-semibold text-white">{aluno.name || '–'}</div>
                      <div className="text-dark-400 text-sm">{aluno.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-dark-300 text-sm">{aluno.goal || '–'}</td>
                  <td className="px-6 py-4">
                    <span className="bg-primary-500/20 text-primary-400 px-2 py-1 rounded text-sm font-medium">
                      {aluno._count.workoutPlans}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-dark-300 text-sm">{aluno._count.progress}</td>
                  <td className="px-6 py-4 text-dark-400 text-sm">
                    {format(aluno.createdAt, 'dd/MM/yyyy', { locale: ptBR })}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      aluno.active
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {aluno.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Link
                        href={`/admin/alunos/${aluno.id}`}
                        className="text-primary-400 hover:text-primary-300 text-sm font-medium"
                      >
                        Ver
                      </Link>
                      <Link
                        href={`/admin/alunos/${aluno.id}/treinos`}
                        className="text-blue-400 hover:text-blue-300 text-sm font-medium"
                      >
                        Treinos
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {alunos.length === 0 && (
            <div className="text-center py-16 text-dark-400">
              Nenhum aluno cadastrado ainda.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
