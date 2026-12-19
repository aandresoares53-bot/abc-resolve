import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ProgressChart } from '@/components/admin/ProgressChart'

export default async function AlunoDetailPage({ params }: { params: { id: string } }) {
  const aluno = await prisma.user.findUnique({
    where: { id: params.id },
    include: {
      progress: { orderBy: { date: 'asc' } },
      payments: { orderBy: { createdAt: 'desc' }, take: 5 },
      _count: { select: { workoutPlans: true } },
    },
  })

  if (!aluno) notFound()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/alunos" className="text-dark-400 hover:text-white">← Alunos</Link>
          <div>
            <h1 className="text-3xl font-black text-white">{aluno.name}</h1>
            <p className="text-dark-400">{aluno.email}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link href={`/admin/alunos/${aluno.id}/treinos`} className="btn-secondary text-sm">Ver Treinos</Link>
          <Link href={`/admin/mensagens?to=${aluno.id}`} className="btn-primary text-sm">Enviar Mensagem</Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Info */}
        <div className="card space-y-4">
          <h2 className="font-bold text-white text-lg">Informações</h2>
          {[
            { label: 'Telefone', value: aluno.phone },
            { label: 'Objetivo', value: aluno.goal },
            { label: 'Planos', value: aluno._count.workoutPlans },
            { label: 'Status', value: aluno.active ? 'Ativo' : 'Inativo' },
            { label: 'Cadastro', value: format(aluno.createdAt, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) },
          ].map(item => (
            <div key={item.label} className="flex justify-between text-sm">
              <span className="text-dark-400">{item.label}</span>
              <span className="text-white font-medium">{item.value || '–'}</span>
            </div>
          ))}
          {aluno.observations && (
            <div className="border-t border-dark-700 pt-4">
              <p className="text-dark-400 text-xs mb-1">Observações</p>
              <p className="text-dark-200 text-sm">{aluno.observations}</p>
            </div>
          )}
        </div>

        {/* Progress Chart */}
        <div className="lg:col-span-2 card">
          <h2 className="font-bold text-white text-lg mb-4">Evolução do Peso (kg)</h2>
          <ProgressChart data={aluno.progress} />
        </div>
      </div>

      {/* Payments */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-white text-lg">Pagamentos</h2>
          <Link href={`/admin/alunos/${aluno.id}/pagamentos/novo`} className="text-primary-400 hover:text-primary-300 text-sm">+ Novo</Link>
        </div>

        {aluno.payments.length === 0 ? (
          <p className="text-dark-400 text-sm">Nenhum pagamento registrado.</p>
        ) : (
          <div className="space-y-2">
            {aluno.payments.map(p => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b border-dark-700 last:border-0">
                <div>
                  <p className="text-white text-sm font-medium">{p.description}</p>
                  <p className="text-dark-400 text-xs">Venc: {format(p.dueDate, 'dd/MM/yyyy')}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-white font-semibold">R$ {p.amount.toFixed(2)}</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    p.status === 'PAID' ? 'bg-green-500/20 text-green-400'
                    : p.status === 'PENDING' ? 'bg-yellow-500/20 text-yellow-400'
                    : 'bg-red-500/20 text-red-400'
                  }`}>
                    {p.status === 'PAID' ? 'Pago' : p.status === 'PENDING' ? 'Pendente' : 'Vencido'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
