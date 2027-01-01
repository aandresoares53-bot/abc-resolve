import raw from '../../data/cities.json';
import type { City } from './types';

type Row = [string, string, number, number, string, number];
const rows = raw as unknown as Row[];
const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const folded = rows.map((r) => fold(r[0]));

// a base de municípios simplifica os fusos; o histórico de horário de verão varia por estado
const UF_ZONE: Record<string, string> = {
  AC: 'America/Rio_Branco', AL: 'America/Maceio', AM: 'America/Manaus', AP: 'America/Belem', BA: 'America/Bahia',
  CE: 'America/Fortaleza', MA: 'America/Fortaleza', MS: 'America/Campo_Grande', MT: 'America/Cuiaba', PA: 'America/Belem',
  PB: 'America/Fortaleza', PE: 'America/Recife', PI: 'America/Fortaleza', RN: 'America/Fortaleza', RO: 'America/Porto_Velho',
  RR: 'America/Boa_Vista', SE: 'America/Maceio', TO: 'America/Araguaina',
};

function zoneOf([, region, , lon, tz]: Row) {
  if (!region.endsWith(', Brasil')) return tz;
  const uf = region.slice(0, 2);
  if (tz === 'America/Noronha') return tz;
  if (uf === 'AM' && tz === 'America/Rio_Branco') return 'America/Eirunepe';
  if (uf === 'PA' && lon < -52.5) return 'America/Santarem';
  return UF_ZONE[uf] ?? tz;
}

export function cityById(id: number): City | null {
  const r = rows[id];
  return r ? { id, name: r[0], region: r[1], lat: r[2], lon: r[3], tz: zoneOf(r) } : null;
}

export function searchCities(query: string, limit = 8): City[] {
  const q = fold(query.split(',')[0]);
  if (q.length < 2) return [];
  const score = (i: number) => (folded[i] === q ? 100 : 0) + (folded[i].startsWith(q) ? 50 : 0) + (rows[i][1].endsWith('Brasil') ? 10 : 0) + rows[i][5];
  return folded.map((_, i) => i).filter((i) => folded[i].includes(q))
    .sort((a, b) => score(b) - score(a)).slice(0, limit).map((i) => cityById(i)!);
}
