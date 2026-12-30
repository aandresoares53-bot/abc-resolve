/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { sendLead } from '@/app/actions/public'
import ActionForm from '@/components/ActionForm'
import InstallButton from '@/components/InstallButton'
import SiteHeader from '@/components/SiteHeader'
import { Area, Field, Logo } from '@/components/ui'
import { q } from '@/lib/db'
import { brl, wa } from '@/lib/format'

export const dynamic = 'force-dynamic'

const services = [
  ['Consultoria On-line', 'aula', 'Programa de treino exclusivo, com prescrição e periodização baseadas no que há de mais moderno na ciência. Você treina na hora e no local que quiser, com acompanhamento e suporte.'],
  ['Personal Trainer', 'forca', 'Treinamento personalizado para fitness, bem-estar e performance física, presencial ou on-line ao vivo, com métodos e estratégias feitos para os seus objetivos.'],
  ['Personal Fight', 'boxe', 'Preparação física alinhada à técnica e à tática da sua luta, para o melhor desempenho nos Esportes de Combate e Artes Marciais.'],
  ['Palestras e Mentoria', 'guarda', 'Tendências fitness do ACSM, treinamento de força, fisiologia do exercício e preparação de lutadores para universidades, eventos e profissionais.'],
]
const bio = [
  'Professor de Educação Física — Prêmio “Melhor Formando Turma 2008” · CREF 070416-G/SP',
  'Pós-graduado em Fisiologia do Exercício (UNIFESP)', 'Pós-graduado em Musculação e Condicionamento Físico (FMU)',
  'Pós-graduado em Nutrição Esportiva (CEFIT)', 'Pós-graduado em Neurociência e Psicologia Aplicada (Mackenzie)',
  'Pós-graduando em Teologia Sistemática (Ítalo Brasileiro) e formação em Teologia Bíblica',
  'Criador do Método Hero Performance e escritor de livros',
  'Faixa Preta 3º Dan de Karate Kyokushin, Sensei, praticante há 36 anos',
  '5 Campeonatos Mundiais no Japão, All American (EUA) e 10 Sul-Americanos (campeão médio e vice absoluto)',
  'Campeão Brasileiro Faixa Preta até 80 kg (2024)',
  'Seleção Brasileira de Karate por 20 anos (1998–2016, 2024 e 2025)',
  'Preparador físico e head coach da Hero Performance Fight Team',
]
const h2 = 'text-3xl font-extrabold text-navy sm:text-4xl'

export default async function Home() {
  const plans = await q(`SELECT * FROM hero.plans WHERE active ORDER BY sort,id`)
  const posts = await q(`SELECT slug,title,category FROM hero.posts WHERE published AND NOT members_only ORDER BY published_on DESC,id DESC LIMIT 3`)
  const categories = [...new Set(plans.map((p) => p.category))]

  return (
    <div className="bg-white">
      <SiteHeader />

      <section className="relative overflow-hidden bg-ink text-white">
        <img src="/photos/boxe.webp" alt="Wagner Xavier em guarda de boxe" className="absolute inset-0 h-full w-full object-cover object-[65%_20%] opacity-70 lg:left-auto lg:w-3/5 lg:opacity-100" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:py-32">
          <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-brand">Força · Performance · Autoconhecimento</p>
          <h1 className="mt-4 max-w-xl text-4xl font-extrabold leading-tight sm:text-6xl">Estratégias diferentes. Resultados de verdade.</h1>
          <p className="mt-5 max-w-lg text-base text-white/80">Treinamento físico, preparação de lutadores e o método Hero Performance, com quem vive o esporte há mais de três décadas.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/cadastro" className="btn-brand">Quero ser aluno</Link>
            <a href={wa('Olá Wagner! Vim pelo site e quero saber mais.')} className="btn-brand !bg-white">Falar no WhatsApp</a>
          </div>
        </div>
      </section>

      <section id="servicos" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-20">
        <h2 className={h2}>Serviços</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(([title, img, text]) => (
            <article key={title} className="card flex flex-col overflow-hidden !p-0">
              <img src={`/photos/${img}.webp`} alt="" loading="lazy" className="h-48 w-full object-cover object-top" />
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-extrabold text-navy">{title}</h3>
                <p className="mt-2 flex-1 text-sm text-slate-600">{text}</p>
                <a href={wa(`Olá Wagner! Quero saber sobre ${title}.`)} className="mt-4 text-sm font-extrabold text-brand-dark">Saber mais →</a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="metodo" className="scroll-mt-28 bg-navy text-white">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-brand">O método</p>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Hero Performance</h2>
          <p className="mt-4 max-w-3xl text-white/80">Com base na Educação Física e na Neurociência, o método une treinamento físico e autoconhecimento — corpo, mente e comportamentos — para reduzir interferências e liberar todo o seu potencial. É a sua Jornada do Herói, guiada pelas Tríades da Performance.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[['Hero Fitness Performance', 'Para começar a treinar e nunca mais desistir.', ['Resiliência', 'Pertencimento', 'Sistema de recompensa']],
              ['Hero Fight Performance', 'A sua melhor versão nas Artes Marciais e na vida.', ['Preparação física', 'Preparação técnico-tática', 'Preparação mental e comportamental']]].map(([t, d, items]) => (
              <div key={t as string} className="rounded-2xl border border-white/15 bg-white/5 p-6">
                <h3 className="text-xl font-extrabold text-brand">{t}</h3>
                <p className="mt-2 text-sm text-white/80">{d}</p>
                <ul className="mt-4 space-y-2 text-sm font-semibold">{(items as string[]).map((i) => <li key={i}>▸ {i}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="sobre" className="mx-auto grid max-w-6xl scroll-mt-28 items-start gap-10 px-4 py-20 lg:grid-cols-2">
        <img src="/photos/forca.webp" alt="Wagner Xavier treinando com barra" loading="lazy" className="w-full rounded-3xl lg:sticky lg:top-28" />
        <div>
          <h2 className={h2}>Wagner <span className="text-brand">Xavier</span></h2>
          <ul className="mt-6 space-y-3 text-sm text-slate-700">{bio.map((b) => <li key={b} className="flex gap-3"><span className="text-brand">◆</span>{b}</li>)}</ul>
        </div>
      </section>

      <section id="planos" className="scroll-mt-28 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className={h2}>Planos</h2>
          {categories.map((c) => (
            <div key={c} className="mt-8">
              <h3 className="mb-4 font-extrabold uppercase tracking-wide text-slate-500">{c}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {plans.filter((p) => p.category === c).map((p) => (
                  <div key={p.id} className="card flex flex-col">
                    <p className="font-bold text-navy">{p.name}</p>
                    {p.description && <p className="mt-1 text-sm text-slate-500">{p.description}</p>}
                    <p className="my-4 flex-1 text-3xl font-extrabold">{brl(p.price_cents)}</p>
                    <a href={wa(`Olá Wagner! Tenho interesse no plano ${p.name}.`)} className="btn">Quero este plano</a>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {posts.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-20">
          <div className="flex items-end justify-between gap-4"><h2 className={h2}>Conteúdos</h2><Link href="/blog" className="text-sm font-extrabold text-brand-dark">Ver todos →</Link></div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="card transition hover:border-brand">
                <p className="text-xs font-extrabold uppercase text-brand-dark">{p.category}</p>
                <p className="mt-2 font-bold text-navy">{p.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="contato" className="scroll-mt-28 bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Fale com o Wagner</h2>
            <ul className="mt-6 space-y-3 text-white/80">
              <li>Santo André — SP</li>
              <li>Seg a Sex, das 8h às 18h</li>
              <li><a href={wa('Olá Wagner!')} className="font-bold text-brand">WhatsApp (11) 99532-2922</a></li>
              <li><a href="https://www.instagram.com/professorwagnerxavier/" className="font-bold text-brand">Instagram @professorwagnerxavier</a></li>
              <li>YouTube: Hero Performance</li>
            </ul>
            <div className="mt-6 max-w-xs"><InstallButton className="btn-brand w-full" /></div>
          </div>
          <div className="rounded-2xl bg-white p-6 text-ink">
            <ActionForm action={sendLead} submit="Enviar mensagem">
              <Field label="Nome" name="name" required />
              <Field label="E-mail ou WhatsApp" name="contact" required />
              <Area label="Mensagem" name="message" required />
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
            </ActionForm>
          </div>
        </div>
      </section>

      <footer className="flex flex-col items-center gap-3 border-t px-4 py-8 pb-[calc(2rem+env(safe-area-inset-bottom))] text-center text-xs text-slate-500">
        <Logo className="h-10" />
        <p>© {new Date().getFullYear()} Wagner Xavier — Hero Performance · CREF 070416-G/SP</p>
      </footer>
    </div>
  )
}
