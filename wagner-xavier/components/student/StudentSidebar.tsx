'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const nav = [
  { href: '/aluno', label: 'Início', icon: '🏠' },
  { href: '/aluno/treinos', label: 'Meus Treinos', icon: '💪' },
  { href: '/aluno/progresso', label: 'Evolução', icon: '📈' },
  { href: '/aluno/mensagens', label: 'Mensagens', icon: '💬' },
]

export function StudentSidebar() {
  const path = usePathname()

  return (
    <aside className="w-64 bg-dark-900 border-r border-dark-800 flex flex-col flex-shrink-0 hidden md:flex">
      <div className="px-6 py-5 border-b border-dark-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary-500 rounded-lg flex items-center justify-center font-black text-white text-sm">
            WX
          </div>
          <div>
            <div className="font-bold text-white text-sm">Wagner Xavier</div>
            <div className="text-primary-400 text-xs">Portal do Aluno</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {nav.map(item => {
          const active = item.href === '/aluno' ? path === '/aluno' : path.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                  : 'text-dark-400 hover:text-white hover:bg-dark-800'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-dark-800">
        <Link href="/api/auth/signout" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-dark-400 hover:text-red-400 hover:bg-red-500/5 transition-all w-full">
          <span>🚪</span>
          Sair
        </Link>
      </div>
    </aside>
  )
}
