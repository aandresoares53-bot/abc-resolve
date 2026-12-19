'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function ProgressForm() {
  const router = useRouter()
  const [form, setForm] = useState({
    weight: '', bodyFat: '', chest: '', waist: '', hip: '', arm: '', thigh: '', notes: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const res = await fetch('/api/progresso', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    setLoading(false)
    if (res.ok) {
      setSuccess(true)
      setForm({ weight: '', bodyFat: '', chest: '', waist: '', hip: '', arm: '', thigh: '', notes: '' })
      router.refresh()
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  const fields = [
    { key: 'weight', label: 'Peso (kg)', placeholder: '75.5' },
    { key: 'bodyFat', label: '% Gordura', placeholder: '18.5' },
    { key: 'chest', label: 'Peito (cm)', placeholder: '100' },
    { key: 'waist', label: 'Cintura (cm)', placeholder: '80' },
    { key: 'hip', label: 'Quadril (cm)', placeholder: '95' },
    { key: 'arm', label: 'Braço (cm)', placeholder: '35' },
    { key: 'thigh', label: 'Coxa (cm)', placeholder: '58' },
  ]

  return (
    <div className="card">
      <h2 className="font-bold text-white text-lg mb-5">Registrar Medidas</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {fields.map(f => (
            <div key={f.key}>
              <label className="block text-xs font-medium text-dark-300 mb-1.5">{f.label}</label>
              <input
                type="number"
                step="0.1"
                className="input-field text-sm"
                placeholder={f.placeholder}
                value={(form as any)[f.key]}
                onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
              />
            </div>
          ))}
        </div>

        <div>
          <label className="block text-xs font-medium text-dark-300 mb-1.5">Observações</label>
          <textarea
            className="input-field resize-none text-sm"
            rows={2}
            placeholder="Como foi o treino? Como está se sentindo?"
            value={form.notes}
            onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
          />
        </div>

        {success && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg px-4 py-3 text-green-400 text-sm">
            ✓ Medidas registradas com sucesso!
          </div>
        )}

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Salvando...' : 'Salvar Medidas'}
        </button>
      </form>
    </div>
  )
}
