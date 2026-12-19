import Link from 'next/link'
import Image from 'next/image'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'

const LOGO = 'https://wagnerxavier.com.br/wp-content/uploads/2023/02/logo_light.png'
const BANNER = 'https://wagnerxavier.com.br/wp-content/uploads/2022/05/foto_banner_01.jpg'
const WAGNER_PHOTO = 'https://wagnerxavier.com.br/wp-content/uploads/2022/05/xavier.jpg'
const PERSONAL_PHOTO = 'https://wagnerxavier.com.br/wp-content/uploads/2022/06/personal.jpg'
const LATEST_PHOTO = 'https://wagnerxavier.com.br/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-16-at-12.37.31.jpeg'

export default async function HomePage() {
  const session = await getServerSession(authOptions)
  if (session) {
    redirect(session.user.role === 'ADMIN' ? '/admin' : '/aluno')
  }

  return (
    <main className="min-h-screen bg-dark-950 font-sans">

      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-dark-950/95 backdrop-blur border-b border-dark-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Image src={LOGO} alt="Wagner Xavier" width={180} height={50} className="h-10 w-auto object-contain" unoptimized />
          <div className="flex items-center gap-4">
            <a href="#servicos" className="text-dark-300 hover:text-white text-sm font-semibold hidden md:block transition-colors">Serviços</a>
            <a href="#sobre" className="text-dark-300 hover:text-white text-sm font-semibold hidden md:block transition-colors">Sobre</a>
            <Link href="/login" className="btn-primary text-xs py-2 px-5">
              Área do Aluno
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative min-h-screen flex items-center pt-20">
        {/* Background foto banner */}
        <div className="absolute inset-0 z-0">
          <Image
            src={BANNER}
            alt="Hero Performance"
            fill
            className="object-cover object-center"
            priority
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-950 via-dark-950/80 to-dark-950/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-dark-950/30" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-primary-500/15 border border-primary-500/30 rounded-full px-4 py-1.5 mb-6">
              <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
              <span className="text-primary-400 text-sm font-bold uppercase tracking-widest">Hero Performance</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-black text-white leading-tight mb-4">
              WAGNER<br />
              <span className="text-primary-400">XAVIER</span>
            </h1>
            <p className="text-dark-200 text-xl font-semibold mb-2">Personal Trainer & Personal Fight</p>
            <p className="text-dark-400 text-lg leading-relaxed mb-8 max-w-xl">
              Treinos 100% personalizados e exclusivos. Resultados reais com método cientificamente embasado.
              Seja o <strong className="text-white">herói da sua jornada</strong>.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/login" className="btn-primary text-center">
                Acessar Plataforma →
              </Link>
              <a href="#servicos" className="btn-secondary text-center">
                Conhecer Serviços
              </a>
            </div>

            {/* Credenciais rápidas */}
            <div className="flex flex-wrap gap-6 mt-10 text-sm">
              {[
                { icon: '🥋', text: 'Faixa Preta 3º Dan Kyokushin' },
                { icon: '🌍', text: '5x Seleção Brasileira no Japão' },
                { icon: '🏆', text: 'Campeão Brasileiro 2024' },
              ].map(c => (
                <div key={c.text} className="flex items-center gap-2 text-dark-300">
                  <span>{c.icon}</span>
                  <span className="font-semibold">{c.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="bg-primary-500 py-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { label: 'Anos de Experiência', value: '20+' },
            { label: 'Alunos Transformados', value: '500+' },
            { label: 'Campeonatos Mundiais', value: '5' },
            { label: 'Pós-Graduações', value: '4' },
          ].map(s => (
            <div key={s.label}>
              <div className="text-4xl font-black text-white">{s.value}</div>
              <div className="text-primary-100 text-sm font-semibold mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* SERVIÇOS */}
      <section id="servicos" className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <span className="text-primary-400 text-sm font-bold uppercase tracking-widest">O que ofereço</span>
          <h2 className="text-4xl font-black text-white mt-2">Estratégias Diferentes.<br /><span className="text-primary-400">Resultados Garantidos.</span></h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: '💻', title: 'Consultoria Online', desc: 'Treine na hora e local que quiser com um plano exclusivo, suporte e acompanhamento total a distância.' },
            { icon: '🏋️', title: 'Personal Trainer', desc: 'Treinamento personalizado presencial ou online com os melhores métodos para seus objetivos.' },
            { icon: '🥊', title: 'Personal Fight', desc: 'Preparação física alinhada com técnica-tática específica para Esportes de Combate e Artes Marciais.' },
            { icon: '🦸', title: 'Hero Performance', desc: 'Método exclusivo que une fitness, performance e autoconhecimento para o seu próximo nível.' },
          ].map(s => (
            <div key={s.title} className="card hover:border-primary-500/50 transition-all group">
              <div className="text-4xl mb-4">{s.icon}</div>
              <h3 className="font-black text-white text-lg mb-2 group-hover:text-primary-400 transition-colors">{s.title}</h3>
              <p className="text-dark-400 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SOBRE */}
      <section id="sobre" className="bg-dark-900 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="relative h-[500px] rounded-2xl overflow-hidden">
                <Image src={LATEST_PHOTO} alt="Wagner Xavier" fill className="object-cover object-top" unoptimized />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-900/60 to-transparent" />
              </div>
              <div className="absolute -bottom-4 -right-4 bg-primary-500 rounded-xl p-4 text-white text-center shadow-2xl">
                <div className="text-2xl font-black">CREF</div>
                <div className="font-bold text-sm">070416-G/SP</div>
              </div>
            </div>

            <div>
              <span className="text-primary-400 text-sm font-bold uppercase tracking-widest">Sobre mim</span>
              <h2 className="text-4xl font-black text-white mt-2 mb-6">Wagner Xavier<br /><span className="text-primary-400">Hero Performance</span></h2>

              <p className="text-dark-300 leading-relaxed mb-6">
                Professor de Educação Física premiado como <strong className="text-white">"Melhor Formando Turma 2008"</strong>,
                com quatro pós-graduações (UNIFESP, FMU, CEFIT, Mackenzie) e 36 anos de prática em Karate Kyokushin.
              </p>
              <p className="text-dark-300 leading-relaxed mb-8">
                Atleta da Seleção Brasileira por 20 anos, representou o Brasil em <strong className="text-white">5 Campeonatos Mundiais no Japão</strong>,
                All American USA e 10 Sul-Americanos. Criador do método <strong className="text-white">Hero Performance</strong>.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                {[
                  '✔ Prof. de Educação Física',
                  '✔ Pós-grad. UNIFESP / FMU / Mackenzie',
                  '✔ Faixa Preta 3º Dan Kyokushin',
                  '✔ Campeão Brasileiro 2024',
                  '✔ Seleção Brasileira 20 anos',
                  '✔ Método Hero Performance',
                ].map(c => (
                  <div key={c} className="text-dark-300 text-sm font-semibold flex items-start gap-2">
                    <span className="text-primary-400 flex-shrink-0">{c.slice(0, 1)}</span>
                    {c.slice(2)}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <a href="tel:11995322922" className="btn-primary">
                  📞 (11) 99532-2922
                </a>
                <Link href="/login" className="btn-secondary">
                  Área do Aluno
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <span className="text-primary-400 text-sm font-bold uppercase tracking-widest">Plataforma</span>
          <h2 className="text-4xl font-black text-white mt-2">Como Funciona<br /><span className="text-primary-400">a Consultoria Online</span></h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            { n: '01', icon: '📋', title: 'Anamnese', desc: 'Você preenche o questionário com objetivos, histórico e disponibilidade de treino.' },
            { n: '02', icon: '💪', title: 'Treino Exclusivo', desc: 'Wagner monta seu plano personalizado com vídeos, instruções e orientações detalhadas.' },
            { n: '03', icon: '📈', title: 'Acompanhamento', desc: 'Evolução monitorada, ajustes periódicos e suporte direto via chat na plataforma.' },
          ].map(step => (
            <div key={step.n} className="card relative overflow-hidden hover:border-primary-500/40 transition-all group">
              <div className="absolute top-4 right-4 text-7xl font-black text-dark-700 group-hover:text-primary-500/10 transition-all select-none">
                {step.n}
              </div>
              <div className="text-4xl mb-4">{step.icon}</div>
              <h3 className="text-xl font-black text-white mb-3">{step.title}</h3>
              <p className="text-dark-400 leading-relaxed text-sm">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary-500 to-primary-600 py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-black text-white mb-4">Pronto para ser o herói<br />da sua jornada?</h2>
          <p className="text-primary-100 text-lg mb-8">
            Acesse sua conta e comece hoje mesmo a transformação que você merece.
          </p>
          <Link href="/login" className="inline-block bg-white text-primary-600 font-black px-10 py-4 rounded-xl hover:bg-primary-50 transition-colors text-lg uppercase tracking-wide">
            Acessar Plataforma →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-dark-950 border-t border-dark-800 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <Image src={LOGO} alt="Wagner Xavier" width={150} height={40} className="h-8 w-auto object-contain" unoptimized />
          <div className="text-dark-500 text-sm text-center">
            © {new Date().getFullYear()} Wagner Xavier Hero Performance · Santo André – SP · CREF 070416-G/SP
          </div>
          <div className="flex items-center gap-4 text-dark-400 text-sm">
            <a href="tel:11995322922" className="hover:text-primary-400 transition-colors">(11) 99532-2922</a>
            <a href="https://www.instagram.com/wagnerxavier" target="_blank" rel="noopener noreferrer" className="hover:text-primary-400 transition-colors">Instagram</a>
          </div>
        </div>
      </footer>
    </main>
  )
}
