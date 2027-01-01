import { buildChart, formatDegree, SIGNS, type Chart } from './astro';
import { numerology, type Numerology } from './numerology';
import * as T from './texts';
import type { City } from './types';

export type ProductId = 'numerologia' | 'mapa' | 'combo';
export const PRODUCTS: Record<ProductId, { name: string; price: string; label: string; description: string }> = {
  numerologia: { name: 'Numerologia Cabalística', price: '34.90', label: 'R$ 34,90', description: 'Todos os seus números, lições cármicas e ano pessoal' },
  mapa: { name: 'Mapa Astral Completo', price: '39.90', label: 'R$ 39,90', description: 'Mandala, planetas, casas e aspectos' },
  combo: { name: 'Combo Cifra Celeste', price: '59.90', label: 'R$ 59,90', description: 'Mapa astral, numerologia e a síntese entre os dois' },
};

export interface Input { product: ProductId; name: string; date: string; time: string | null; city: City; }
export interface Section { title: string; items: { heading: string; text: string }[]; }
export interface Report { name: string; subtitle: string; chart?: Chart; numbers?: Numerology; sections: Section[]; }

function astroSections(chart: Chart): Section[] {
  const sun = chart.planets[0], moon = chart.planets[1];
  const moonUncertain = (chart.moonSigns?.length ?? 1) > 1;
  const base = [
    { heading: `Sol em ${SIGNS[sun.sign]}`, text: T.SUN[sun.sign] },
    moonUncertain
      ? { heading: 'Lua', text: `No dia do seu nascimento a Lua mudou de signo (${chart.moonSigns!.map((s) => SIGNS[s]).join(' ou ')}). Com a hora exata é possível definir.` }
      : { heading: `Lua em ${SIGNS[moon.sign]}`, text: T.MOON[moon.sign] },
  ];
  if (chart.asc !== undefined) {
    const s = Math.floor(chart.asc / 30);
    base.push({ heading: `Ascendente em ${SIGNS[s]}`, text: T.ASC[s] });
  }
  const sections: Section[] = [
    { title: 'Seu trio principal', items: base },
    {
      title: 'Os planetas no seu céu',
      items: chart.planets.slice(2).map((p) => ({
        heading: `${p.glyph} ${p.name} em ${SIGNS[p.sign]} ${formatDegree(p.lon)}${p.house ? ` · casa ${p.house}` : ''}${p.retro ? ' · retrógrado' : ''}`,
        text: `Em ${SIGNS[p.sign]}, ${T.PLANET_THEME[p.name]} ${T.SIGN_STYLE[p.sign]}.`
          + (p.house ? ` Essa energia se revela nos temas de ${T.HOUSES[p.house - 1]}.` : '')
          + (p.retro ? ' Retrógrado, pede revisão e um olhar para dentro.' : ''),
      })),
    },
  ];
  if (chart.cusps) {
    sections.push({
      title: `As 12 casas (${chart.houseSystem})`,
      items: chart.cusps.map((c, i) => {
        const inside = chart.planets.filter((p) => p.house === i + 1).map((p) => p.name);
        return {
          heading: `Casa ${i + 1} em ${SIGNS[Math.floor(c / 30)]} ${formatDegree(c)}`,
          text: `A área de ${T.HOUSES[i]} é vivida ${T.SIGN_STYLE[Math.floor(c / 30)]}.`
            + (inside.length ? ` Presentes aqui: ${inside.join(', ')}.` : ''),
        };
      }),
    });
  }
  sections.push({
    title: 'Aspectos principais',
    items: chart.aspects.slice(0, 14).map((a) => ({
      heading: `${a.a} em ${a.type} com ${a.b} (orbe ${a.orb.toFixed(1).replace('.', ',')}°)`,
      text: `Entre o modo como ${T.PLANET_THEME[a.a]} e como ${T.PLANET_THEME[a.b]}, ${T.ASPECT_TEXT[a.type]}.`,
    })),
  });
  return sections;
}

function numberSections(n: Numerology): Section[] {
  const keys = Object.keys(T.POSITION) as (keyof typeof T.POSITION)[];
  return [
    {
      title: 'Seus números cabalísticos',
      items: keys.map((k) => ({
        heading: `${T.POSITION[k][0]} ${n[k]} · ${T.NUMBER[n[k]].title}`,
        text: `${T.POSITION[k][1]} No ${n[k]}, vibram ${T.NUMBER[n[k]].text}`,
      })),
    },
    {
      title: 'Lições e ciclos',
      items: [
        { heading: 'Lições cármicas', text: n.licoes.length ? n.licoes.map((l) => `${l}: ${T.LESSON[l]}`).join('; ') + '.' : 'Seu nome reúne todos os números de 1 a 8: não há lição cármica em aberto.' },
        { heading: 'Tendências ocultas', text: n.tendencias.length ? n.tendencias.map((t) => `excesso do ${t} (${T.NUMBER[t].title}): ${T.NUMBER[t].text}`).join(' ') : 'Não há número em excesso no seu nome.' },
        { heading: `Ano pessoal ${n.anoPessoal} em ${n.ano}`, text: T.PERSONAL_YEAR[n.anoPessoal] },
      ],
    },
  ];
}

function synthesis(chart: Chart, n: Numerology): Section {
  const count = [0, 0, 0, 0];
  const points = [...chart.planets.map((p) => p.sign), ...(chart.asc !== undefined ? [Math.floor(chart.asc / 30)] : [])];
  for (const s of points) count[s % 4]++;
  const top = count.indexOf(Math.max(...count));
  const low = count.indexOf(Math.min(...count));
  const sun = chart.planets[0].sign;
  return {
    title: 'Síntese: o céu e o nome',
    items: [
      { heading: `Elemento em destaque: ${T.ELEMENTS[top][0]}`, text: `Seu céu acentua ${T.ELEMENTS[top][1]}. O elemento menos presente é ${T.ELEMENTS[low][0]}: cultivar ${T.ELEMENTS[low][1]} traz equilíbrio.` },
      { heading: `Sol em ${SIGNS[sun]} e Destino ${n.destino}`, text: `Você caminha ${T.SIGN_STYLE[sun]}, e a estrada proposta pela sua data é a de ${T.NUMBER[n.destino].title}. Quando esses dois se encontram, sua vida ganha direção.` },
      { heading: `Missão ${n.missao} no ano pessoal ${n.anoPessoal}`, text: `${T.PERSONAL_YEAR[n.anoPessoal]} Faça isso a serviço da sua missão de ${T.NUMBER[n.missao].title}.` },
    ],
  };
}

export function buildReport(input: Input, year = new Date().getFullYear()): Report {
  const { product, name, date, time, city } = input;
  const chart = product !== 'numerologia' ? buildChart(date, time, city) : undefined;
  const numbers = product !== 'mapa' ? numerology(name, date, year) : undefined;
  const sections = [
    ...(chart && numbers ? [synthesis(chart, numbers)] : []),
    ...(chart ? astroSections(chart) : []),
    ...(numbers ? numberSections(numbers) : []),
  ];
  const [y, m, d] = date.split('-');
  return {
    name, chart, numbers, sections,
    subtitle: `${d}/${m}/${y}${time ? ` às ${time}` : ''} · ${city.name}, ${city.region}`,
  };
}

/** Degustação: pouco e simples. */
export function buildDemo(input: Omit<Input, 'product'>) {
  const chart = buildChart(input.date, input.time, input.city);
  const n = numerology(input.name, input.date, new Date().getFullYear());
  const sun = chart.planets[0].sign;
  const items = [{ heading: `Sol em ${SIGNS[sun]}`, text: T.SUN[sun] }];
  if (chart.asc !== undefined) {
    const s = Math.floor(chart.asc / 30);
    items.push({ heading: `Ascendente em ${SIGNS[s]}`, text: T.ASC[s] });
  }
  items.push({ heading: `Número de Destino ${n.destino} · ${T.NUMBER[n.destino].title}`, text: `No seu caminho vibram ${T.NUMBER[n.destino].text}` });
  return { items };
}
