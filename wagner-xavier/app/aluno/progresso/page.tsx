import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ProgressForm } from '@/components/student/ProgressForm'
import { ProgressChart } from '@/components/admin/ProgressChart'

export default async function ProgressoPage() {
  const session = await getServerSession(authOptions)

  const records = await prisma.progress.findMany({
    where: { userId: session!.user.id },
    orderBy: { date: 'asc' },
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white">Minha Evolução</h1>
        <p className="text-dark-400 mt-1">Registre suas medidas e acompanhe o progresso</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <ProgressForm />

        <div className="card">
          <h2 className="font-bold text-white text-lg mb-4">Evolução do Peso</h2>
          <ProgressChart data={records} />
        </div>
      </div>

      {records.length > 0 && (
        <div className="card overflow-hidden p-0">
          <div className="px-6 py-4 border-b border-dark-700">
            <h2 className="font-bold text-white">Histórico de Medidas</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-700 bg-dark-900">
                  {['Data', 'Peso', '% Gordura', 'Peito', 'Cintura', 'Quadril', 'Braço', 'Coxa'].map(h => (
                    <th key={h} className="text-left text-dark-400 font-medium px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...records].reverse().map(r => (
                  <tr key={r.id} className="border-b border-dark-800 hover:bg-dark-800/50">
                    <td className="px-4 py-3 text-dark-300">{new Date(r.date).toLocaleDateString('pt-BR')}</td>
                    <td className="px-4 py-3 text-white font-medium">{r.weight ? `${r.weight}kg` : '–'}</td>
                    <td className="px-4 py-3 text-dark-300">{r.bodyFat ? `${r.bodyFat}%` : '–'}</td>
                    <td className="px-4 py-3 text-dark-300">{r.chest ? `${r.chest}cm` : '–'}</td>
                    <td className="px-4 py-3 text-dark-300">{r.waist ? `${r.waist}cm` : '–'}</td>
                    <td className="px-4 py-3 text-dark-300">{r.hip ? `${r.hip}cm` : '–'}</td>
                    <td className="px-4 py-3 text-dark-300">{r.arm ? `${r.arm}cm` : '–'}</td>
                    <td className="px-4 py-3 text-dark-300">{r.thigh ? `${r.thigh}cm` : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
