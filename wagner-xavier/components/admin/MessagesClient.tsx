'use client'

import { useState, useRef, useEffect } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function MessagesClient({ students, messages: initialMessages, adminId }: {
  students: any[]
  messages: any[]
  adminId: string
}) {
  const [selectedStudent, setSelectedStudent] = useState(students[0] ?? null)
  const [messages, setMessages] = useState(initialMessages)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const conversation = messages.filter(m =>
    (m.senderId === adminId && m.receiverId === selectedStudent?.id) ||
    (m.senderId === selectedStudent?.id && m.receiverId === adminId)
  ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation.length])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim() || !selectedStudent) return
    setSending(true)

    const res = await fetch('/api/mensagens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receiverId: selectedStudent.id, content: text }),
    })

    if (res.ok) {
      const msg = await res.json()
      setMessages(prev => [...prev, msg])
      setText('')
    }
    setSending(false)
  }

  return (
    <div className="flex gap-5 h-[600px]">
      {/* Students list */}
      <div className="w-64 flex-shrink-0 card overflow-y-auto p-0">
        <div className="p-3 border-b border-dark-700">
          <p className="text-dark-400 text-xs font-medium uppercase tracking-wide">Alunos</p>
        </div>
        {students.map(s => {
          const unread = messages.filter(m => m.senderId === s.id && !m.read).length
          return (
            <button
              key={s.id}
              onClick={() => setSelectedStudent(s)}
              className={`w-full text-left flex items-center gap-3 px-3 py-3 border-b border-dark-800 transition-colors hover:bg-dark-700 ${selectedStudent?.id === s.id ? 'bg-dark-700' : ''}`}
            >
              <div className="w-9 h-9 bg-primary-500/20 rounded-full flex items-center justify-center text-primary-400 font-bold text-sm flex-shrink-0">
                {s.name?.[0]?.toUpperCase() ?? '?'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{s.name}</p>
                <p className="text-dark-500 text-xs truncate">{s.email}</p>
              </div>
              {unread > 0 && (
                <span className="bg-primary-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold flex-shrink-0">
                  {unread}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Chat */}
      <div className="flex-1 card flex flex-col p-0 overflow-hidden">
        {selectedStudent ? (
          <>
            <div className="px-5 py-4 border-b border-dark-700 flex-shrink-0">
              <p className="font-semibold text-white">{selectedStudent.name}</p>
              <p className="text-dark-500 text-xs">{selectedStudent.email}</p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {conversation.length === 0 && (
                <p className="text-dark-500 text-sm text-center py-10">Nenhuma mensagem ainda. Diga olá!</p>
              )}
              {conversation.map(m => {
                const isAdmin = m.senderId === adminId
                return (
                  <div key={m.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${isAdmin ? 'bg-primary-500 text-white' : 'bg-dark-700 text-dark-100'}`}>
                      <p className="text-sm">{m.content}</p>
                      <p className={`text-xs mt-1 ${isAdmin ? 'text-primary-200' : 'text-dark-500'}`}>
                        {format(new Date(m.createdAt), 'HH:mm', { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={send} className="p-4 border-t border-dark-700 flex gap-3 flex-shrink-0">
              <input
                className="input-field flex-1"
                placeholder="Digite sua mensagem..."
                value={text}
                onChange={e => setText(e.target.value)}
              />
              <button type="submit" className="btn-primary px-5" disabled={sending || !text.trim()}>
                {sending ? '...' : 'Enviar'}
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-dark-500 text-sm">
            Selecione um aluno para ver as mensagens
          </div>
        )}
      </div>
    </div>
  )
}
