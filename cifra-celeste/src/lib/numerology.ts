/** Tabela cabalística mais usada no Brasil (valores de 1 a 8). */
const GROUPS = ['AIQJY', 'BKR', 'CGLS', 'DMT', 'EHN', 'UVWX', 'OZ', 'FP'];
const VALUES: Record<string, number> = {};
GROUPS.forEach((g, i) => { for (const c of g) VALUES[c] = i + 1; });
const VOWELS = new Set('AEIOUY');

export function letters(name: string) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '').split('');
}

export function reduce(n: number): number {
  while (n > 9 && n !== 11 && n !== 22) n = String(n).split('').reduce((s, d) => s + Number(d), 0);
  return n;
}

const sum = (list: string[]) => list.reduce((s, c) => s + VALUES[c], 0);

export interface Numerology {
  motivacao: number; impressao: number; expressao: number; destino: number;
  nascimento: number; missao: number; anoPessoal: number; ano: number;
  licoes: number[]; tendencias: number[];
}

export function numerology(name: string, date: string, year: number): Numerology {
  const all = letters(name);
  const [y, m, d] = date.split('-').map(Number);
  const expressao = reduce(sum(all));
  const destino = reduce(`${d}${m}${y}`.split('').reduce((s, x) => s + Number(x), 0));
  const count = Array(9).fill(0);
  for (const c of all) count[VALUES[c]]++;
  const digits = [1, 2, 3, 4, 5, 6, 7, 8];
  return {
    motivacao: reduce(sum(all.filter((c) => VOWELS.has(c)))),
    impressao: reduce(sum(all.filter((c) => !VOWELS.has(c)))),
    expressao,
    destino,
    nascimento: reduce(d),
    missao: reduce(expressao + destino),
    anoPessoal: reduce(reduce(d) + reduce(m) + reduce(year)) % 9 || 9,
    ano: year,
    licoes: digits.filter((n) => count[n] === 0),
    tendencias: digits.filter((n) => count[n] > 3),
  };
}
