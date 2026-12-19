'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

const LOGO = 'https://wagnerxavier.com.br/wp-content/uploads/2023/02/logo_light.png'

const nav = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/alunos', label: 'Alunos', icon: '👥' },
  { href: '/admin/mensagens', label: 'Mensagens', icon: '💬' },
]

export function AdminTopbar({ user }: { user: any }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const path = usePathname()

  return (
    <>
      <header className="bg-dark-900 border-b border-dark-800 px-5 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <button className="md:hidden text-dark-400 hover:text-white p-1" onClick={() => setMobileOpen(o => !o)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="md:hidden">
            <Image src={LOGO} alt="Wagner Xavier" width={120} height={34} className="h-7 w-auto object-contain" unoptimized />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-dark-400 text-sm font-semibold hidden sm:block">{user.name}</span>
          <span className="bg-primary-500/20 text-primary-400 text-xs font-bold px-2 py-1 rounded uppercase">Admin</span>
          <button onClick={() => signOut({ callbackUrl: '/login' })} className="text-dark-500 hover:text-accent-400 transition-colors text-sm font-bold uppercase tracking-wide">
            Sair
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="md:hidden bg-dark-900 border-b border-dark-800 p-4 space-y-1">
          {nav.map(item => {
            const active = item.href === '/admin' ? path === '/admin' : path.startsWith(item.href)
            return (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wide transition-all ${
                  active ? 'bg-primary-500/20 text-primary-400' : 'text-dark-400 hover:text-white hover:bg-dark-800'
                }`}
              >
                <span>{item.icon}</span>{item.label}
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}
