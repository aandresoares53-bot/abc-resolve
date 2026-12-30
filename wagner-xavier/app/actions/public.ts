'use server'
import { q } from '@/lib/db'
import { clientIp, throttled } from '@/lib/auth'
import { str, type State } from '@/lib/form'

export async function sendLead(_: State, f: FormData): Promise<State> {
  if (str(f, 'website')) return { ok: 'Mensagem enviada!' } // honeypot
  const name = str(f, 'name', 100), contact = str(f, 'contact', 120), message = str(f, 'message', 1000)
  if (!name || !contact || !message) return { error: 'Preencha todos os campos.' }
  if (await throttled(`lead:${await clientIp()}`, 5)) return { error: 'Muitas mensagens. Tente mais tarde.' }
  await q(`INSERT INTO hero.leads(name,contact,message) VALUES ($1,$2,$3)`, [name, contact, message])
  return { ok: 'Mensagem enviada! Retornaremos em breve.' }
}
