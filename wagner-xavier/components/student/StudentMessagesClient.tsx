'use client'

import { useState, useRef, useEffect } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function StudentMessagesClient({ messages: initialMessages, adminId, adminName, userId }: {
  messages: any[]
  adminId: string
  adminName: string
  userId: string
}) {
  const [messages, setMessages] = useState(initialMessages)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    setSending(true)

    const res = await fetch('/api/mensagens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receiverId: adminId, content: text }),
    })

    if (res.ok) {
      const msg = await res.json()
      setMessages(prev => [...prev, msg])
      setText('')
    }
    setSending(false)
  }

  return (
    <div className="card flex flex-col h-[560px] p-0 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-dark-700 flex items-center gap-3 flex-shrink-0">
        <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center font-bold text-white">
          WX
        </div>
        <div>
          <p className="font-semibold text-white">{adminName}</p>
          <p className="text-dark-500 text-xs">Personal Trainer</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">👋</div>
            <p className="text-dark-400 text-sm">Mande uma mensagem para o Wagner!</p>
          </div>
        )}
        {messages.map(m => {
          const isMe = m.senderId === userId
          return (
            <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              {!isMe && (
                <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0 mr-2">
                  WX
                </div>
              )}
              <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                isMe ? 'bg-primary-500 text-white' : 'bg-dark-700 text-dark-100'
              }`}>
                <p className="text-sm leading-relaxed">{m.content}</p>
                <p className={`text-xs mt-1.5 ${isMe ? 'text-primary-200' : 'text-dark-500'}`}>
                  {format(new Date(m.createdAt), "HH:mm · dd/MM", { locale: ptBR })}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={send} className="p-4 border-t border-dark-700 flex gap-3 flex-shrink-0">
        <input
          className="input-field flex-1"
          placeholder="Digite sua mensagem..."
          value={text}
          onChange={e => setText(e.target.value)}
        />
        <button type="submit" className="btn-primary px-5 flex-shrink-0" disabled={sending || !text.trim()}>
          {sending ? '...' : '→'}
        </button>
      </form>
    </div>
  )
}
