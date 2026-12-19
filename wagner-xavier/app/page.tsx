import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function HomePage() {
  const session = await getServerSession(authOptions)
  if (session) {
    redirect(session.user.role === 'ADMIN' ? '/admin' : '/aluno')
  }

  return (
    <main className="min-h-screen bg-dark-950 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950" />
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary-500/5 to-transparent" />

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center font-black text-white text-lg">
            WX
          </div>
          <span className="font-bold text-xl text-white">Wagner Xavier</span>
        </div>
        <Link href="/login" className="btn-primary text-sm">
          Entrar
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-primary-500/10 border border-primary-500/20 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
            <span className="text-primary-400 text-sm font-medium">Personal Trainer Especializado</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white leading-tight mb-6">
            Transforme seu
            <span className="text-primary-500"> Corpo</span>,<br />
            Transforme sua
            <span className="text-primary-500"> Vida</span>
          </h1>

          <p className="text-dark-300 text-xl leading-relaxed mb-10 max-w-2xl">
            Treinos 100% personalizados e exclusivos, acompanhamento completo da sua evolução,
            metodologia científica e suporte direto com Wagner Xavier.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/login" className="btn-primary text-center text-base">
              Acessar Plataforma
            </Link>
            <a href="#como-funciona" className="btn-secondary text-center text-base">
              Como Funciona
            </a>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20">
          {[
            { label: 'Alunos Ativos', value: '200+' },
            { label: 'Anos de Experiência', value: '10+' },
            { label: 'Treinos Criados', value: '1500+' },
            { label: 'Satisfação', value: '98%' },
          ].map(stat => (
            <div key={stat.label} className="card text-center">
              <div className="text-3xl font-black text-primary-500 mb-1">{stat.value}</div>
              <div className="text-dark-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Como Funciona */}
      <section id="como-funciona" className="relative z-10 max-w-7xl mx-auto px-6 py-24">
        <h2 className="text-4xl font-black text-center text-white mb-4">Como Funciona</h2>
        <p className="text-dark-400 text-center mb-16 max-w-xl mx-auto">
          Processo simples, resultado garantido.
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              step: '01',
              title: 'Anamnese',
              desc: 'Preenchimento do questionário com seus objetivos, histórico e disponibilidade.',
              icon: '📋',
            },
            {
              step: '02',
              title: 'Treino Personalizado',
              desc: 'Wagner monta um treino exclusivo para você com vídeos e instruções detalhadas.',
              icon: '💪',
            },
            {
              step: '03',
              title: 'Acompanhamento',
              desc: 'Evolução monitorada, ajustes periódicos e suporte direto via chat.',
              icon: '📈',
            },
          ].map(item => (
            <div key={item.step} className="card relative overflow-hidden group hover:border-primary-500/50 transition-all">
              <div className="absolute top-4 right-4 text-6xl font-black text-dark-700 group-hover:text-primary-500/20 transition-all">
                {item.step}
              </div>
              <div className="text-4xl mb-4">{item.icon}</div>
              <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
              <p className="text-dark-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24">
        <div className="card bg-gradient-to-br from-primary-500/10 to-dark-800 border-primary-500/30 text-center py-16">
          <h2 className="text-4xl font-black text-white mb-4">Pronto para começar?</h2>
          <p className="text-dark-300 mb-8 max-w-md mx-auto">
            Acesse sua conta e dê o primeiro passo rumo à transformação.
          </p>
          <Link href="/login" className="btn-primary text-base">
            Acessar Agora →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-dark-800 py-8 text-center text-dark-500 text-sm">
        © {new Date().getFullYear()} Wagner Xavier Personal Trainer. Todos os direitos reservados.
      </footer>
    </main>
  )
}
