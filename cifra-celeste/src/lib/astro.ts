import * as A from 'astronomy-engine';
import { DateTime } from 'luxon';

export const SIGNS = ['Áries','Touro','Gêmeos','Câncer','Leão','Virgem','Libra','Escorpião','Sagitário','Capricórnio','Aquário','Peixes'];
export const GLYPHS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
export const PLANETS = [
  ['Sol','☉',A.Body.Sun], ['Lua','☽',A.Body.Moon], ['Mercúrio','☿',A.Body.Mercury], ['Vênus','♀',A.Body.Venus],
  ['Marte','♂',A.Body.Mars], ['Júpiter','♃',A.Body.Jupiter], ['Saturno','♄',A.Body.Saturn], ['Urano','♅',A.Body.Uranus],
  ['Netuno','♆',A.Body.Neptune], ['Plutão','♇',A.Body.Pluto],
] as const;

const RAD = Math.PI / 180;
export const norm = (x: number) => ((x % 360) + 360) % 360;
export const signOf = (lon: number) => Math.floor(norm(lon) / 30);
export function formatDegree(lon: number) {
  const min = Math.floor((norm(lon) % 30) * 60);
  return `${Math.floor(min / 60)}°${String(min % 60).padStart(2, '0')}'`;
}

export interface BirthPlace { lat: number; lon: number; tz: string; }
export interface Planet { name: string; glyph: string; lon: number; sign: number; retro: boolean; house?: number; }
export interface Aspect { a: string; b: string; type: string; orb: number; }
export interface Chart {
  planets: Planet[];
  asc?: number; mc?: number; cusps?: number[]; houseSystem?: string;
  aspects: Aspect[];
  /** sem hora: signo da Lua pode ser qualquer um destes */
  moonSigns?: number[];
}

/** Converte data/hora locais para UTC usando o histórico de fusos e horário de verão. */
export function toUtc(date: string, time: string, tz: string): Date {
  const dt = DateTime.fromISO(`${date}T${time}`, { zone: tz });
  if (!dt.isValid) throw new Error('Data ou hora inválida');
  return dt.toJSDate();
}

function longitude(body: A.Body, when: Date) {
  return A.Ecliptic(A.GeoVector(body, when, true)).elon;
}

const ASPECTS = [
  ['conjunção', 0, 8], ['sextil', 60, 5], ['quadratura', 90, 7], ['trígono', 120, 7], ['oposição', 180, 8],
] as const;

function findAspects(planets: Planet[]): Aspect[] {
  const out: Aspect[] = [];
  for (let i = 0; i < planets.length; i++) for (let j = i + 1; j < planets.length; j++) {
    let d = Math.abs(planets[i].lon - planets[j].lon);
    if (d > 180) d = 360 - d;
    for (const [type, angle, max] of ASPECTS) {
      const orb = Math.abs(d - angle);
      if (orb <= max) out.push({ a: planets[i].name, b: planets[j].name, type, orb });
    }
  }
  return out.sort((x, y) => x.orb - y.orb);
}

/** longitude eclíptica correspondente a uma ascensão reta (ponto sobre a eclíptica) */
const raToLon = (ra: number, eps: number) => norm(Math.atan2(Math.sin(ra * RAD), Math.cos(ra * RAD) * Math.cos(eps)) / RAD);

export function angles(when: Date, lat: number, lon: number) {
  const time = A.MakeTime(when);
  const ramc = norm(A.SiderealTime(time) * 15 + lon);
  const T = time.tt / 36525;
  const eps = (23.439291 - 0.0130042 * T) * RAD;
  const mc = raToLon(ramc, eps);
  const asc = norm(Math.atan2(Math.cos(ramc * RAD),
    -(Math.sin(ramc * RAD) * Math.cos(eps) + Math.tan(lat * RAD) * Math.sin(eps))) / RAD);
  return { ramc, eps, mc, asc };
}

/** Casas de Placidus por iteração; perto dos polos usa casas iguais. */
export function houses(when: Date, lat: number, lon: number) {
  const { ramc, eps, mc, asc } = angles(when, lat, lon);
  const equal = { asc, mc, cusps: Array.from({ length: 12 }, (_, i) => norm(asc + i * 30)), system: 'Casas iguais' };
  if (Math.abs(lat) >= 66) return equal;

  // fraction: parte do semiarco; diurnal: medido a partir do MC (casas 11 e 12) ou do fundo do céu (2 e 3)
  const cusp = (fraction: number, diurnal: boolean) => {
    let ra = diurnal ? ramc + fraction * 90 : ramc + 180 - fraction * 90;
    for (let i = 0; i < 40; i++) {
      const l = raToLon(ra, eps) * RAD;
      const dec = Math.asin(Math.sin(eps) * Math.sin(l));
      const ad = Math.asin(Math.max(-1, Math.min(1, Math.tan(lat * RAD) * Math.tan(dec)))) / RAD;
      ra = diurnal ? ramc + fraction * (90 + ad) : ramc + 180 - fraction * (90 - ad);
    }
    return raToLon(ra, eps);
  };

  const c11 = cusp(1 / 3, true), c12 = cusp(2 / 3, true), c2 = cusp(2 / 3, false), c3 = cusp(1 / 3, false);
  const first = [asc, c2, c3, norm(mc + 180), norm(c11 + 180), norm(c12 + 180)];
  return { asc, mc, cusps: [...first, ...first.map((c) => norm(c + 180))], system: 'Placidus' };
}

export function houseOf(lon: number, cusps: number[]) {
  for (let i = 0; i < 12; i++) {
    if (norm(lon - cusps[i]) < norm(cusps[(i + 1) % 12] - cusps[i])) return i + 1;
  }
  return 1;
}

export function buildChart(date: string, time: string | null, place: BirthPlace): Chart {
  const when = toUtc(date, time ?? '12:00', place.tz);
  const next = new Date(when.getTime() + 86_400_000);
  const planets: Planet[] = PLANETS.map(([name, glyph, body]) => {
    const lon = norm(longitude(body, when));
    const retro = name !== 'Sol' && name !== 'Lua' && norm(longitude(body, next) - lon) > 180;
    return { name, glyph, lon, sign: signOf(lon), retro };
  });

  if (!time) {
    const moonSigns = [...new Set(['00:00', '23:59'].map((t) => signOf(longitude(A.Body.Moon, toUtc(date, t, place.tz)))))];
    return { planets, moonSigns, aspects: findAspects(planets).filter((a) => a.a !== 'Lua' && a.b !== 'Lua') };
  }

  const h = houses(when, place.lat, place.lon);
  for (const p of planets) p.house = houseOf(p.lon, h.cusps);
  return { planets, asc: h.asc, mc: h.mc, cusps: h.cusps, houseSystem: h.system, aspects: findAspects(planets) };
}
