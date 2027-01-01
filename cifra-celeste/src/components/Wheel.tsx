import { GLYPHS, SIGNS, type Chart } from '@/lib/astro';

const C = 250;
const COLORS: Record<string, string> = { 'trígono': '#6fb7ff', 'sextil': '#6fb7ff', 'quadratura': '#ff8b8b', 'oposição': '#ff8b8b' };

export default function Wheel({ chart }: { chart: Chart }) {
  const start = chart.asc ?? 0; // ascendente (ou 0° de Áries) à esquerda
  const point = (lon: number, r: number) => {
    const a = ((180 + lon - start) * Math.PI) / 180;
    return [+(C + r * Math.cos(a)).toFixed(2), +(C - r * Math.sin(a)).toFixed(2)] as const;
  };
  const line = (lon: number, r1: number, r2: number, w = 1, color = '#5a5d92', key?: string) => {
    const [x1, y1] = point(lon, r1), [x2, y2] = point(lon, r2);
    return <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} />;
  };

  // afasta símbolos muito próximos
  const shown = [...chart.planets].sort((a, b) => a.lon - b.lon).map((p) => ({ ...p, at: p.lon }));
  for (let pass = 0; pass < 20; pass++) for (let i = 0; i < shown.length; i++) {
    const a = shown[i], b = shown[(i + 1) % shown.length];
    const gap = (b.at - a.at + 360) % 360;
    if (gap < 8) { a.at -= (8 - gap) / 2; b.at += (8 - gap) / 2; }
  }
  const byName = Object.fromEntries(chart.planets.map((p) => [p.name, p.lon]));

  return (
    <svg className="wheel" viewBox="0 0 500 500" role="img" aria-label="Mandala do mapa astral">
      {[240, 200, 130].map((r) => <circle key={r} cx={C} cy={C} r={r} fill="none" stroke="#e6c476" strokeOpacity=".7" />)}
      {SIGNS.map((s, i) => {
        const [x, y] = point(i * 30 + 15, 220);
        return (
          <g key={s}>
            {line(i * 30, 200, 240)}
            <text x={x} y={y} fill="#e6c476" fontSize="22" textAnchor="middle" dominantBaseline="central"><title>{s}</title>{GLYPHS[i] + '\uFE0E'}</text>
          </g>
        );
      })}
      {chart.cusps?.map((c, i) => {
        const next = chart.cusps![(i + 1) % 12];
        const [x, y] = point(c + ((next - c + 360) % 360) / 2, 142);
        return (
          <g key={i}>
            {line(c, 130, 200, i % 3 === 0 ? 2.5 : 1, i % 3 === 0 ? '#e6c476' : '#5a5d92')}
            <text x={x} y={y} fill="#aba8cd" fontSize="11" textAnchor="middle" dominantBaseline="central">{i + 1}</text>
          </g>
        );
      })}
      {chart.aspects.filter((a) => COLORS[a.type]).map((a) => {
        const [x1, y1] = point(byName[a.a], 130), [x2, y2] = point(byName[a.b], 130);
        return <line key={a.a + a.b} x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLORS[a.type]} strokeOpacity=".55" />;
      })}
      {shown.map((p) => {
        const [x, y] = point(p.at, 172);
        return (
          <g key={p.name}>
            {line(p.lon, 192, 200, 2, '#ece8fb')}
            <text x={x} y={y} fill="#ece8fb" fontSize="20" textAnchor="middle" dominantBaseline="central"><title>{p.name}</title>{p.glyph + '\uFE0E'}</text>
          </g>
        );
      })}
    </svg>
  );
}
