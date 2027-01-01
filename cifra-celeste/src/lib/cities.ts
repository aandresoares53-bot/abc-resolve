import raw from '../../data/cities.json';
import type { City } from './types';

type Row = [string, string, number, number, string, number];
const rows = raw as unknown as Row[];
const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const folded = rows.map((r) => fold(r[0]));

export function cityById(id: number): City | null {
  const r = rows[id];
  return r ? { id, name: r[0], region: r[1], lat: r[2], lon: r[3], tz: r[4] } : null;
}

export function searchCities(query: string, limit = 8): City[] {
  const q = fold(query.split(',')[0]);
  if (q.length < 2) return [];
  const score = (i: number) => (folded[i] === q ? 100 : 0) + (folded[i].startsWith(q) ? 50 : 0) + (rows[i][1].endsWith('Brasil') ? 10 : 0) + rows[i][5];
  return folded.map((_, i) => i).filter((i) => folded[i].includes(q))
    .sort((a, b) => score(b) - score(a)).slice(0, limit).map((i) => cityById(i)!);
}
