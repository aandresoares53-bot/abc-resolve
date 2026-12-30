import Link from 'next/link'
import { redirect } from 'next/navigation'
import { login } from '@/app/actions/auth'
import ActionForm from '@/components/ActionForm'
import AuthFrame from '@/components/AuthFrame'
import InstallButton from '@/components/InstallButton'
import { Field } from '@/components/ui'
import { getUser } from '@/lib/auth'

export const metadata = { title: 'Entrar' }

export default async function Page() {
  const u = await getUser()
  if (u) redirect(u.role === 'admin' ? '/admin' : '/app')
  return (
    <AuthFrame title="Acesse sua conta" sub="Treinos, evolução e contato direto com o seu treinador.">
      <ActionForm action={login} submit="Entrar">
        <Field label="E-mail" name="email" type="email" autoComplete="username" required />
        <Field label="Senha" name="password" type="password" autoComplete="current-password" required />
      </ActionForm>
      <p className="mt-4 text-center text-sm">Ainda não é aluno? <Link href="/cadastro" className="font-bold text-navy underline">Criar conta</Link></p>
      <p className="mt-2 text-center text-xs text-slate-500">Esqueceu a senha? Peça a redefinição pelo WhatsApp (11) 99532-2922.</p>
      <div className="mt-4"><InstallButton className="btn-ghost w-full" /></div>
    </AuthFrame>
  )
}
