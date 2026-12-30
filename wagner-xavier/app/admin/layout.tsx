import Shell from '@/components/Shell'
import { requireAdmin } from '@/lib/auth'

export const metadata = { title: 'Administração', robots: { index: false } }

export default async function Layout({ children }: { children: React.ReactNode }) {
  const u = await requireAdmin()
  return (
    <Shell name={u.name} links={[
      ['/admin', 'Painel', '⌂'], ['/admin/alunos', 'Alunos', '☺'], ['/admin/mensagens', 'Mensagens', '✉'],
      ['/admin/financeiro', 'Financeiro', '$'], ['/admin/planos', 'Planos', '◆'],
      ['/admin/conteudos', 'Conteúdos', '☰'], ['/admin/leads', 'Contatos do site', '☎'], ['/admin/perfil', 'Meu perfil', '⚙'],
    ]}>{children}</Shell>
  )
}
