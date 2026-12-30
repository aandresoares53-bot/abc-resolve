import { changePassword, updateProfile } from '@/app/actions/auth'
import type { User } from '@/lib/auth'
import ActionForm from './ActionForm'
import { Card, Field, Title } from './ui'

export default function Profile({ u }: { u: User }) {
  return (
    <>
      <Title sub={u.email}>Meu perfil</Title>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Dados">
          <ActionForm action={updateProfile} submit="Salvar">
            <Field label="Nome" name="name" defaultValue={u.name} required />
            <Field label="WhatsApp" name="phone" type="tel" defaultValue={u.phone} />
            <Field label="Objetivo" name="goal" defaultValue={u.goal} />
          </ActionForm>
        </Card>
        <Card title="Alterar senha">
          <ActionForm action={changePassword} submit="Alterar senha">
            <Field label="Senha atual" name="current" type="password" autoComplete="current-password" required />
            <Field label="Nova senha" name="password" type="password" autoComplete="new-password" minLength={8} required />
          </ActionForm>
        </Card>
      </div>
    </>
  )
}
