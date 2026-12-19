import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function RecentMessages({ messages }: { messages: any[] }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-white text-lg">Mensagens Recentes</h2>
        <Link href="/admin/mensagens" className="text-primary-400 hover:text-primary-300 text-sm">Ver todas</Link>
      </div>

      <div className="space-y-3">
        {messages.length === 0 ? (
          <p className="text-dark-400 text-sm text-center py-6">Nenhuma mensagem nova</p>
        ) : messages.map(m => (
          <Link key={m.id} href="/admin/mensagens" className="flex items-start gap-3 p-3 rounded-lg hover:bg-dark-700 transition-colors">
            <div className="w-9 h-9 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400 font-bold text-sm flex-shrink-0">
              {m.sender.name ? m.sender.name[0].toUpperCase() : '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium">{m.sender.name}</p>
              <p className="text-dark-400 text-xs truncate">{m.content}</p>
            </div>
            <span className="text-dark-500 text-xs flex-shrink-0">
              {format(new Date(m.createdAt), 'HH:mm')}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
