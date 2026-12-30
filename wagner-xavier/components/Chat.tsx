import { dateTime } from '@/lib/format'
import { Empty } from './ui'

export default function Chat({ messages, mineIsAdmin }: { messages: any[]; mineIsAdmin: boolean }) {
  if (!messages.length) return <Empty>Nenhuma mensagem ainda.</Empty>
  return (
    <div className="flex max-h-[55vh] flex-col-reverse gap-2 overflow-y-auto pr-1">
      {[...messages].reverse().map((m) => {
        const mine = m.from_admin === mineIsAdmin
        return (
          <div key={m.id} className={`max-w-[85%] rounded-2xl px-4 py-2 ${mine ? 'self-end bg-navy text-white' : 'self-start bg-slate-100'}`}>
            <p className="whitespace-pre-wrap break-words text-sm">{m.body}</p>
            <p className={`mt-1 text-[11px] ${mine ? 'text-white/60' : 'text-slate-500'}`}>{dateTime(m.created_at)}</p>
          </div>
        )
      })}
    </div>
  )
}
