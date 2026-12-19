'use client'

import { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MUSCLE_GROUPS = ['Peito', 'Costas', 'Ombro', 'Bíceps', 'Tríceps', 'Pernas', 'Glúteo', 'Core', 'Cardio', 'Funcional']

type Exercise = {
  name: string; sets: number; reps: string; rest: number; notes: string; muscleGroup: string; videoUrl: string; order: number
}
type Workout = { name: string; dayOfWeek: number; exercises: Exercise[] }

export default function NovoPlanoPage() {
  const params = useParams()
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [plan, setPlan] = useState({
    title: '', description: '', objective: '', level: 'BEGINNER', duration: 8
  })
  const [workouts, setWorkouts] = useState<Workout[]>([
    { name: 'Treino A', dayOfWeek: 1, exercises: [] }
  ])

  function addWorkout() {
    setWorkouts(w => [...w, { name: `Treino ${String.fromCharCode(65 + w.length)}`, dayOfWeek: 2, exercises: [] }])
  }

  function removeWorkout(i: number) {
    setWorkouts(w => w.filter((_, idx) => idx !== i))
  }

  function addExercise(wi: number) {
    const ex: Exercise = { name: '', sets: 3, reps: '12', rest: 60, notes: '', muscleGroup: '', videoUrl: '', order: workouts[wi].exercises.length }
    setWorkouts(w => w.map((wo, idx) => idx === wi ? { ...wo, exercises: [...wo.exercises, ex] } : wo))
  }

  function removeExercise(wi: number, ei: number) {
    setWorkouts(w => w.map((wo, idx) => idx === wi
      ? { ...wo, exercises: wo.exercises.filter((_, eidx) => eidx !== ei) }
      : wo
    ))
  }

  function updateExercise(wi: number, ei: number, field: keyof Exercise, value: string | number) {
    setWorkouts(w => w.map((wo, idx) => idx === wi
      ? { ...wo, exercises: wo.exercises.map((ex, eidx) => eidx === ei ? { ...ex, [field]: value } : ex) }
      : wo
    ))
  }

  async function handleSubmit() {
    setLoading(true)
    setError('')

    const res = await fetch(`/api/admin/alunos/${params.id}/treinos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...plan, workouts }),
    })

    setLoading(false)
    if (res.ok) {
      router.push(`/admin/alunos/${params.id}/treinos`)
      router.refresh()
    } else {
      const data = await res.json()
      setError(data.error || 'Erro ao criar plano')
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/admin/alunos/${params.id}/treinos`} className="text-dark-400 hover:text-white">← Voltar</Link>
        <div>
          <h1 className="text-3xl font-black text-white">Novo Plano de Treino</h1>
          <p className="text-dark-400">Passo {step} de 2</p>
        </div>
      </div>

      {/* Steps indicator */}
      <div className="flex gap-2">
        {[1, 2].map(s => (
          <div key={s} className={`flex-1 h-1.5 rounded-full transition-all ${s <= step ? 'bg-primary-500' : 'bg-dark-700'}`} />
        ))}
      </div>

      {step === 1 && (
        <div className="card space-y-5">
          <h2 className="text-xl font-bold text-white">Informações do Plano</h2>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">Título *</label>
            <input className="input-field" value={plan.title} onChange={e => setPlan(p => ({ ...p, title: e.target.value }))} placeholder="Ex: Hipertrofia – Fase 1" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">Nível</label>
              <select className="input-field" value={plan.level} onChange={e => setPlan(p => ({ ...p, level: e.target.value }))}>
                <option value="BEGINNER">Iniciante</option>
                <option value="INTERMEDIATE">Intermediário</option>
                <option value="ADVANCED">Avançado</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">Duração (semanas)</label>
              <input type="number" className="input-field" value={plan.duration} onChange={e => setPlan(p => ({ ...p, duration: Number(e.target.value) }))} min={1} max={52} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">Objetivo do plano</label>
            <input className="input-field" value={plan.objective} onChange={e => setPlan(p => ({ ...p, objective: e.target.value }))} placeholder="Ex: Ganho de massa muscular com foco em membros superiores" />
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">Descrição</label>
            <textarea className="input-field resize-none" rows={3} value={plan.description} onChange={e => setPlan(p => ({ ...p, description: e.target.value }))} placeholder="Instruções gerais para o aluno..." />
          </div>

          <button className="btn-primary" onClick={() => plan.title ? setStep(2) : null} disabled={!plan.title}>
            Próximo: Montar Treinos →
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Treinos do Plano</h2>
            <button onClick={addWorkout} className="btn-secondary text-sm">+ Adicionar Dia</button>
          </div>

          {workouts.map((workout, wi) => (
            <div key={wi} className="card space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <input
                    className="input-field max-w-[200px]"
                    value={workout.name}
                    onChange={e => setWorkouts(w => w.map((wo, idx) => idx === wi ? { ...wo, name: e.target.value } : wo))}
                  />
                  <div className="flex gap-1">
                    {DAYS.map((d, di) => (
                      <button
                        key={d}
                        onClick={() => setWorkouts(w => w.map((wo, idx) => idx === wi ? { ...wo, dayOfWeek: di } : wo))}
                        className={`w-9 h-9 rounded-lg text-xs font-semibold transition-all ${workout.dayOfWeek === di ? 'bg-primary-500 text-white' : 'bg-dark-700 text-dark-400 hover:bg-dark-600'}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                {workouts.length > 1 && (
                  <button onClick={() => removeWorkout(wi)} className="text-red-400 hover:text-red-300 text-sm ml-3">Remover</button>
                )}
              </div>

              {/* Exercises */}
              <div className="space-y-3">
                {workout.exercises.map((ex, ei) => (
                  <div key={ei} className="bg-dark-900 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-dark-400 text-sm font-medium">Exercício {ei + 1}</span>
                      <button onClick={() => removeExercise(wi, ei)} className="text-red-400 hover:text-red-300 text-xs">✕ Remover</button>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      <div className="col-span-2 md:col-span-1">
                        <input className="input-field text-sm" placeholder="Nome do exercício *" value={ex.name} onChange={e => updateExercise(wi, ei, 'name', e.target.value)} />
                      </div>
                      <select className="input-field text-sm" value={ex.muscleGroup} onChange={e => updateExercise(wi, ei, 'muscleGroup', e.target.value)}>
                        <option value="">Grupo muscular</option>
                        {MUSCLE_GROUPS.map(g => <option key={g}>{g}</option>)}
                      </select>
                      <input className="input-field text-sm" placeholder="Séries" type="number" min={1} value={ex.sets} onChange={e => updateExercise(wi, ei, 'sets', Number(e.target.value))} />
                      <input className="input-field text-sm" placeholder="Reps (ex: 12 ou 8-12)" value={ex.reps} onChange={e => updateExercise(wi, ei, 'reps', e.target.value)} />
                      <input className="input-field text-sm" placeholder="Descanso (seg)" type="number" min={0} value={ex.rest} onChange={e => updateExercise(wi, ei, 'rest', Number(e.target.value))} />
                      <input className="input-field text-sm" placeholder="URL do vídeo (opcional)" value={ex.videoUrl} onChange={e => updateExercise(wi, ei, 'videoUrl', e.target.value)} />
                    </div>
                    <input className="input-field text-sm" placeholder="Observações (opcional)" value={ex.notes} onChange={e => updateExercise(wi, ei, 'notes', e.target.value)} />
                  </div>
                ))}

                <button onClick={() => addExercise(wi)} className="w-full border-2 border-dashed border-dark-700 hover:border-primary-500/50 text-dark-400 hover:text-primary-400 rounded-lg py-3 text-sm font-medium transition-all">
                  + Adicionar Exercício
                </button>
              </div>
            </div>
          ))}

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm">{error}</div>
          )}

          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="btn-secondary">← Voltar</button>
            <button onClick={handleSubmit} className="btn-primary" disabled={loading}>
              {loading ? 'Salvando...' : 'Criar Plano de Treino'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
