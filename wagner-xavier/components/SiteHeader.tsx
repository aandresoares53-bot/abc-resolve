import Link from 'next/link'
import { Logo } from './ui'

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/"><Logo className="h-9 sm:h-12" /></Link>
        <nav className="hidden gap-6 text-sm font-bold text-navy md:flex">
          <a href="/#servicos">Serviços</a><a href="/#metodo">Hero Performance</a><a href="/#planos">Planos</a>
          <Link href="/blog">Blog</Link><a href="/#contato">Contato</a>
        </nav>
        <Link href="/login" className="btn">Área do aluno</Link>
      </div>
      <nav className="flex gap-5 overflow-x-auto px-4 pb-2 text-xs font-bold text-navy md:hidden">
        <a href="/#servicos">Serviços</a><a href="/#metodo">Método</a><a href="/#planos">Planos</a>
        <Link href="/blog">Blog</Link><a href="/#contato">Contato</a>
      </nav>
    </header>
  )
}
