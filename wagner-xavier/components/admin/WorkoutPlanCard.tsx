'use client'

import { useState } from 'react'

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export function WorkoutPlanCard({ plan, alunoId }: { plan: any; alunoId: string }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="card">
      <div className="flex items-center justify-between cursor-pointer" onClick={() => setOpen(o => !o)}>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-white text-xl">{plan.title}</h3>
            {plan.active && <span className="bg-green-500/20 text-green-400 text-xs px-2 py-0.5 rounded">Ativo</span>}
          </div>
          <p className="text-dark-400 text-sm mt-0.5">{plan.objective || plan.description || 'Sem descrição'}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-dark-400 text-sm">{plan.workouts.length} treinos</span>
          <span className="text-dark-400 text-xl">{open ? '▲' : '▼'}</span>
        </div>
      </div>

      {open && (
        <div className="mt-5 space-y-5 border-t border-dark-700 pt-5">
          {plan.workouts.map((workout: any) => (
            <div key={workout.id}>
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-primary-500/20 text-primary-400 text-xs px-2 py-1 rounded font-medium">
                  {DAYS[workout.dayOfWeek]}
                </span>
                <h4 className="font-semibold text-white">{workout.name}</h4>
              </div>
              <div className="bg-dark-900 rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-dark-700">
                      {['#', 'Exercício', 'Grupo', 'Séries', 'Reps', 'Descanso'].map(h => (
                        <th key={h} className="text-left text-dark-500 font-medium px-4 py-2">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {workout.exercises.map((ex: any, i: number) => (
                      <tr key={ex.id} className="border-b border-dark-800 last:border-0">
                        <td className="px-4 py-2.5 text-primary-500 font-bold">{i + 1}</td>
                        <td className="px-4 py-2.5">
                          <div className="text-white font-medium">{ex.name}</div>
                          {ex.notes && <div className="text-dark-500 text-xs">{ex.notes}</div>}
                          {ex.videoUrl && (
                            <a href={ex.videoUrl} target="_blank" rel="noopener noreferrer" className="text-primary-400 text-xs hover:underline">▶ vídeo</a>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-dark-400">{ex.muscleGroup || '–'}</td>
                        <td className="px-4 py-2.5 text-white">{ex.sets}</td>
                        <td className="px-4 py-2.5 text-white">{ex.reps}</td>
                        <td className="px-4 py-2.5 text-dark-400">{ex.rest}s</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
