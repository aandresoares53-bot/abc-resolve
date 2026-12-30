import Link from 'next/link'

export const Logo = ({ className = 'h-10' }: { className?: string }) =>
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/brand/logo.png" alt="Wagner Xavier — Hero Performance" width={402} height={101} className={`w-auto ${className}`} />

export const Title = ({ children, sub }: { children: React.ReactNode; sub?: string }) => (
  <header className="mb-6">
    <h1 className="text-2xl font-extrabold text-navy sm:text-3xl">{children}</h1>
    {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
  </header>
)

export const Card = ({ title, children, className = '' }: { title?: string; children: React.ReactNode; className?: string }) => (
  <section className={`card min-w-0 ${className}`}>
    {title && <h2 className="mb-4 text-base font-bold text-navy">{title}</h2>}
    {children}
  </section>
)

export const Stat = ({ label, value, href }: { label: string; value: React.ReactNode; href?: string }) => {
  const body = (
    <div className="card h-full border-l-4 !border-l-brand">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 break-words text-2xl font-extrabold text-navy">{value}</p>
    </div>
  )
  return href ? <Link href={href} className="block">{body}</Link> : body
}

export const Field = ({ label, className = '', ...p }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <label className={`block ${className}`}>
    <span className="label">{label}</span>
    <input className="input" {...p} />
  </label>
)

export const Area = ({ label, className = '', ...p }: { label: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <label className={`block ${className}`}>
    <span className="label">{label}</span>
    <textarea className="input" rows={3} {...p} />
  </label>
)

export const Select = ({ label, className = '', children, ...p }: { label: string } & React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <label className={`block ${className}`}>
    <span className="label">{label}</span>
    <select className="input" {...p}>{children}</select>
  </label>
)

export const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">{children}</p>
)

const tones: Record<string, string> = {
  green: 'bg-emerald-100 text-emerald-800', amber: 'bg-amber-100 text-amber-800',
  red: 'bg-red-100 text-red-700', gray: 'bg-slate-100 text-slate-600',
}
export const Badge = ({ tone, children }: { tone: keyof typeof tones; children: React.ReactNode }) => (
  <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${tones[tone]}`}>{children}</span>
)

export const StatusBadge = ({ status }: { status: string }) =>
  status === 'active' ? <Badge tone="green">Ativo</Badge>
    : status === 'pending' ? <Badge tone="amber">Pendente</Badge> : <Badge tone="red">Bloqueado</Badge>

export const PayBadge = ({ paid, due, today }: { paid: unknown; due: string; today: string }) =>
  paid ? <Badge tone="green">Pago</Badge> : due < today ? <Badge tone="red">Vencido</Badge> : <Badge tone="amber">Em aberto</Badge>
