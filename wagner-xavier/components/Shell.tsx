'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { logout } from '@/app/actions/auth'
import InstallButton from './InstallButton'
import { Logo } from './ui'

export default function Shell({ links, name, children }: { links: [string, string, string][]; name: string; children: React.ReactNode }) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  const active = (href: string) => (href === '/app' || href === '/admin' ? path === href : path.startsWith(href))

  return (
    <div className="min-h-dvh lg:pl-64">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-white px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] lg:hidden">
        <Logo className="h-9" />
        <button className="btn-ghost" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Fechar' : 'Menu'}</button>
      </header>
      {open && <button aria-label="Fechar menu" className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 flex-col overflow-y-auto border-r bg-white pt-[env(safe-area-inset-top)] lg:flex ${open ? 'flex' : 'hidden'}`}>
        <div className="border-b p-4"><Logo className="h-11" /></div>
        <nav className="flex-1 space-y-1 p-3">
          {links.map(([href, label, icon]) => (
            <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${active(href) ? 'bg-navy text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              <span aria-hidden className="w-5 text-center">{icon}</span>{label}
            </Link>
          ))}
        </nav>
        <div className="space-y-2 border-t p-4">
          <p className="truncate text-sm font-bold">{name}</p>
          <InstallButton />
          <form action={logout}><button className="btn-ghost w-full">Sair</button></form>
        </div>
      </aside>
      <main className="mx-auto max-w-6xl p-4 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:p-6 lg:p-8">{children}</main>
    </div>
  )
}
