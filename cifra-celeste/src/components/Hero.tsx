import { GLYPHS } from '@/lib/astro';

const polar = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return [+(160 + r * Math.cos(a)).toFixed(2), +(160 + r * Math.sin(a)).toFixed(2)] as const;
};

export default function Hero() {
  return (
    <header className="hero no-print">
      <div className="emblem" aria-hidden="true">
        <svg viewBox="0 0 320 320" className="spin">
          {[156, 118, 104].map((r) => <circle key={r} cx="160" cy="160" r={r} />)}
          {GLYPHS.map((g, i) => {
            const [x1, y1] = polar(i * 30, 118), [x2, y2] = polar(i * 30, 156), [x, y] = polar(i * 30 + 15, 137);
            return <g key={g}><line x1={x1} y1={y1} x2={x2} y2={y2} /><text x={x} y={y}>{g + '\uFE0E'}</text></g>;
          })}
          {Array.from({ length: 72 }, (_, i) => {
            const [x1, y1] = polar(i * 5, 104), [x2, y2] = polar(i * 5, i % 6 ? 109 : 118);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
        </svg>
        <svg viewBox="0 0 320 320" className="spin reverse">
          {[0, 120, 240].map((d) => <line key={d} x1={polar(d - 90, 92)[0]} y1={polar(d - 90, 92)[1]} x2={polar(d + 30, 92)[0]} y2={polar(d + 30, 92)[1]} />)}
          {[60, 180, 300].map((d) => <line key={d} x1={polar(d - 90, 92)[0]} y1={polar(d - 90, 92)[1]} x2={polar(d + 30, 92)[0]} y2={polar(d + 30, 92)[1]} />)}
          <circle cx="160" cy="160" r="92" />
        </svg>
        <span className="core">☾</span>
      </div>
      <p className="kicker">✦ Astrologia &amp; Numerologia Cabalística ✦</p>
      <h1>Cifra Celeste</h1>
      <p className="tagline">O que o céu e o seu nome revelam sobre você.</p>
    </header>
  );
}
