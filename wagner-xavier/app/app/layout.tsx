import Shell from '@/components/Shell'
import { requireStudent } from '@/lib/auth'

export const metadata = { title: 'Área do aluno', robots: { index: false } }

export default async function Layout({ children }: { children: React.ReactNode }) {
  const u = await requireStudent()
  return (
    <Shell name={u.name} links={[
      ['/app', 'Início', '⌂'], ['/app/treinos', 'Meus treinos', '◆'], ['/app/evolucao', 'Evolução', '↗'],
      ['/app/mensagens', 'Mensagens', '✉'], ['/app/financeiro', 'Financeiro', '$'],
      ['/app/conteudos', 'Conteúdos', '☰'], ['/app/perfil', 'Meu perfil', '☺'],
    ]}>{children}</Shell>
  )
}
