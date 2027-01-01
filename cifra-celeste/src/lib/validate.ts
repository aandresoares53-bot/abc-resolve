import { cityById } from './cities';
import { letters } from './numerology';
import type { City } from './types';

export function parsePerson(body: any): { name: string; date: string; time: string | null; city: City } | string {
  const name = String(body?.name ?? '').trim().replace(/\s+/g, ' ');
  if (letters(name).length < 2 || name.length > 100) return 'Informe seu nome completo de nascimento.';
  const date = String(body?.date ?? '');
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const d = m && new Date(`${date}T00:00:00Z`);
  if (!d || isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date || date < '1900-01-01' || d.getTime() > Date.now()) return 'Data de nascimento inválida.';
  const time = body?.time ? String(body.time) : null;
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return 'Hora de nascimento inválida.';
  const city = Number.isInteger(body?.cityId) ? cityById(body.cityId) : null;
  if (!city) return 'Escolha a cidade de nascimento na lista.';
  return { name, date, time, city };
}
