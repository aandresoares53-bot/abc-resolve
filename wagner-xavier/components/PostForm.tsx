import { savePost } from '@/app/actions/admin'
import ActionForm from './ActionForm'
import { Area, Field } from './ui'

export default function PostForm({ p }: { p?: any }) {
  return (
    <ActionForm action={savePost} submit={p ? 'Salvar' : 'Publicar'}>
      {p && <input type="hidden" name="id" value={p.id} />}
      <Field label="Título" name="title" defaultValue={p?.title} required />
      <Field label="Categoria" name="category" defaultValue={p?.category ?? 'Novidades'} />
      <Area label="Texto" name="body" rows={12} defaultValue={p?.body} required />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={p?.published ?? true} /> Publicado</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="members_only" defaultChecked={p?.members_only} /> Exclusivo para alunos</label>
    </ActionForm>
  )
}
