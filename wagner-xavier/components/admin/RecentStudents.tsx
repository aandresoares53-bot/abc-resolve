import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function RecentStudents({ students }: { students: any[] }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-white text-lg">Alunos Recentes</h2>
        <Link href="/admin/alunos" className="text-primary-400 hover:text-primary-300 text-sm">Ver todos</Link>
      </div>

      <div className="space-y-3">
        {students.length === 0 ? (
          <p className="text-dark-400 text-sm text-center py-6">Nenhum aluno ainda</p>
        ) : students.map(s => (
          <Link key={s.id} href={`/admin/alunos/${s.id}`} className="flex items-center gap-3 p-3 rounded-lg hover:bg-dark-700 transition-colors">
            <div className="w-9 h-9 bg-primary-500/20 rounded-full flex items-center justify-center text-primary-400 font-bold text-sm flex-shrink-0">
              {s.name ? s.name[0].toUpperCase() : '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{s.name || s.email}</p>
              <p className="text-dark-500 text-xs truncate">{s.goal || 'Sem objetivo definido'}</p>
            </div>
            <span className={`flex-shrink-0 w-2 h-2 rounded-full ${s.active ? 'bg-green-400' : 'bg-dark-600'}`} />
          </Link>
        ))}
      </div>
    </div>
  )
}
