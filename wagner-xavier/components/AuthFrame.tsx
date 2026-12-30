/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { Logo } from './ui'

export default function AuthFrame({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-[1.15fr_1fr]">
      <div className="relative h-64 overflow-hidden bg-ink sm:h-80 lg:h-auto">
        <img src="/photos/guarda.webp" alt="Wagner Xavier, fundador do método Hero Performance" className="absolute inset-0 h-full w-full object-cover object-[55%_15%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-dark via-navy-dark/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white lg:p-12">
          <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-brand">Hero Performance</p>
          <p className="mt-2 text-xl font-extrabold leading-tight sm:text-2xl lg:text-4xl">Seja o herói da sua jornada.</p>
          <p className="mt-2 text-xs text-white/80 sm:text-sm">Wagner Xavier · Fundador · CREF 070416-G/SP · Faixa Preta 3º Dan</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-10 pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 flex justify-center"><Logo className="h-16" /></Link>
          <h1 className="text-center text-2xl font-extrabold text-navy">{title}</h1>
          <p className="mb-6 mt-1 text-center text-sm text-slate-500">{sub}</p>
          {children}
          <p className="mt-8 text-center text-sm"><Link href="/" className="font-semibold text-slate-500 hover:text-navy">← Voltar ao site</Link></p>
        </div>
      </div>
    </main>
  )
}
