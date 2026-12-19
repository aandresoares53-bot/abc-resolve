'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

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
      <header className="bg-dark-900 border-b border-dark-800 px-6 py-4 flex items-center justify-between flex-shrink-0">
        {/* Mobile logo + hamburger */}
        <div className="flex items-center gap-3">
          <button
            className="md:hidden text-dark-400 hover:text-white"
            onClick={() => setMobileOpen(o => !o)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="md:hidden flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center font-black text-white text-xs">WX</div>
            <span className="font-bold text-white text-sm">Admin</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-dark-400 text-sm hidden sm:block">{user.name}</span>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="text-dark-400 hover:text-red-400 transition-colors text-sm"
          >
            Sair
          </button>
        </div>
      </header>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="md:hidden bg-dark-900 border-b border-dark-800 p-4 space-y-1">
          {nav.map(item => {
            const active = item.href === '/admin' ? path === '/admin' : path.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active ? 'bg-primary-500/20 text-primary-400' : 'text-dark-400 hover:text-white hover:bg-dark-800'
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}
