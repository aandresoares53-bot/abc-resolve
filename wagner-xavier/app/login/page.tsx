'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'

const LOGO = 'https://wagnerxavier.com.br/wp-content/uploads/2023/02/logo_light.png'
const BANNER = 'https://wagnerxavier.com.br/wp-content/uploads/2022/05/xavier.jpg'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false,
    })

    setLoading(false)

    if (res?.error) {
      setError('E-mail ou senha incorretos.')
    } else {
      const session = await fetch('/api/auth/session').then(r => r.json())
      router.push(session?.user?.role === 'ADMIN' ? '/admin' : '/aluno')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen bg-dark-950 flex">
      {/* Lado esquerdo – foto */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <Image
          src={BANNER}
          alt="Wagner Xavier"
          fill
          className="object-cover object-center"
          unoptimized
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-dark-950/40 to-dark-950/60" />
        <div className="absolute bottom-10 left-10 right-10">
          <div className="bg-dark-950/80 backdrop-blur rounded-2xl p-6 border border-primary-500/20">
            <p className="text-primary-400 text-xs font-bold uppercase tracking-widest mb-2">Hero Performance</p>
            <p className="text-white font-black text-2xl">"Seja o herói<br />da sua jornada."</p>
            <p className="text-dark-400 text-sm mt-2">— Wagner Xavier</p>
          </div>
        </div>
      </div>

      {/* Lado direito – formulário */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-10">
            <Link href="/" className="inline-block mb-6">
              <Image src={LOGO} alt="Wagner Xavier" width={200} height={56} className="h-12 w-auto mx-auto object-contain" unoptimized />
            </Link>
            <h1 className="text-2xl font-black text-white">Bem-vindo de volta!</h1>
            <p className="text-dark-400 mt-1 text-sm">Acesse sua conta para continuar</p>
          </div>

          {/* Form */}
          <div className="card border-dark-700">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-dark-300 mb-2 uppercase tracking-wide">E-mail</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="seu@email.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-dark-300 mb-2 uppercase tracking-wide">Senha</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                />
              </div>

              {error && (
                <div className="bg-accent-500/10 border border-accent-500/30 rounded-lg px-4 py-3 text-accent-400 text-sm font-semibold">
                  ⚠ {error}
                </div>
              )}

              <button type="submit" className="btn-primary w-full py-3 text-sm" disabled={loading}>
                {loading ? 'Entrando...' : 'Entrar na Plataforma'}
              </button>
            </form>
          </div>

          <p className="text-center text-dark-500 text-sm mt-6">
            <Link href="/" className="text-primary-400 hover:text-primary-300 font-semibold transition-colors">
              ← Voltar ao site
            </Link>
          </p>

          {/* Contato */}
          <p className="text-center text-dark-600 text-xs mt-8">
            Problemas para acessar? Fale com Wagner: <span className="text-dark-400">(11) 99532-2922</span>
          </p>
        </div>
      </div>
    </div>
  )
}
