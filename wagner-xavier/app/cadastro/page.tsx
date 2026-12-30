import Link from 'next/link'
import { register } from '@/app/actions/auth'
import ActionForm from '@/components/ActionForm'
import AuthFrame from '@/components/AuthFrame'
import { Field } from '@/components/ui'

export const metadata = { title: 'Criar conta' }

export default function Page() {
  return (
    <AuthFrame title="Faça parte do time" sub="Seu acesso é liberado após aprovação.">
      <ActionForm action={register} submit="Enviar cadastro">
        <Field label="Nome completo" name="name" autoComplete="name" required />
        <Field label="E-mail" name="email" type="email" autoComplete="email" required />
        <Field label="WhatsApp" name="phone" type="tel" autoComplete="tel" />
        <Field label="Seu objetivo" name="goal" placeholder="Ex.: hipertrofia, preparação para luta" />
        <Field label="Senha (mín. 8 caracteres)" name="password" type="password" autoComplete="new-password" minLength={8} required />
      </ActionForm>
      <p className="mt-4 text-center text-sm">Já tem conta? <Link href="/login" className="font-bold text-navy underline">Entrar</Link></p>
    </AuthFrame>
  )
}
