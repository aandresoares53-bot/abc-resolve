'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function NovoAlunoPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', goal: '', observations: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/admin/alunos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    setLoading(false)

    if (res.ok) {
      router.push('/admin/alunos')
      router.refresh()
    } else {
      const data = await res.json()
      setError(data.error || 'Erro ao criar aluno')
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/alunos" className="text-dark-400 hover:text-white transition-colors">
          ← Voltar
        </Link>
        <div>
          <h1 className="text-3xl font-black text-white">Novo Aluno</h1>
          <p className="text-dark-400">Cadastre um novo aluno na plataforma</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">Nome completo *</label>
              <input
                className="input-field"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">Telefone</label>
              <input
                className="input-field"
                placeholder="(11) 99999-9999"
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">E-mail *</label>
            <input
              type="email"
              className="input-field"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">Senha inicial *</label>
            <input
              type="password"
              className="input-field"
              placeholder="Mínimo 6 caracteres"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              minLength={6}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">Objetivo</label>
            <select
              className="input-field"
              value={form.goal}
              onChange={e => setForm(f => ({ ...f, goal: e.target.value }))}
            >
              <option value="">Selecione...</option>
              <option>Hipertrofia</option>
              <option>Emagrecimento</option>
              <option>Condicionamento Físico</option>
              <option>Reabilitação</option>
              <option>Performance</option>
              <option>Saúde Geral</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">Observações</label>
            <textarea
              className="input-field resize-none"
              rows={3}
              placeholder="Histórico de lesões, limitações, etc."
              value={form.observations}
              onChange={e => setForm(f => ({ ...f, observations: e.target.value }))}
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Salvando...' : 'Criar Aluno'}
            </button>
            <Link href="/admin/alunos" className="btn-secondary">
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
