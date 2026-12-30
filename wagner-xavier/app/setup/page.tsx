import { redirect } from 'next/navigation'
import { setup } from '@/app/actions/auth'
import ActionForm from '@/components/ActionForm'
import AuthFrame from '@/components/AuthFrame'
import { Field } from '@/components/ui'
import { one } from '@/lib/db'

export const metadata = { title: 'Instalação', robots: { index: false } }
export const dynamic = 'force-dynamic'

export default async function Page() {
  if (await one(`SELECT 1 FROM hero.users WHERE role='admin'`)) redirect('/login')
  return (
    <AuthFrame title="Primeiro acesso" sub="Crie a conta do administrador. Esta tela desaparece depois.">
      <ActionForm action={setup} submit="Criar administrador">
        <Field label="Código de instalação" name="token" type="password" required />
        <Field label="Seu nome" name="name" defaultValue="Wagner Xavier" required />
        <Field label="E-mail" name="email" type="email" required />
        <Field label="Senha (mín. 8 caracteres)" name="password" type="password" autoComplete="new-password" minLength={8} required />
      </ActionForm>
    </AuthFrame>
  )
}
