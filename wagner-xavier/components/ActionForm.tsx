'use client'
import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import type { State } from '@/lib/form'

function Submit({ label, className }: { label: string; className: string }) {
  const { pending } = useFormStatus()
  return <button disabled={pending} className={className}>{pending ? 'Aguarde…' : label}</button>
}

export default function ActionForm({ action, submit, children, className = 'grid gap-3', buttonClass = 'btn' }: {
  action: (s: State, f: FormData) => Promise<State>
  submit: string
  children: React.ReactNode
  className?: string
  buttonClass?: string
}) {
  const [state, run] = useActionState(action, {} as State)
  // React limpa o formulário após a action; em caso de erro, mantemos o que foi digitado.
  return (
    <form
      action={run}
      className={className}
      onReset={(e) => { if (state.error) e.preventDefault() }}
    >
      {children}
      <div aria-live="polite" className="col-span-full empty:hidden">
        {state.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
        {state.ok && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{state.ok}</p>}
      </div>
      <Submit label={submit} className={`col-span-full ${buttonClass}`} />
    </form>
  )
}
