/** Fundo decorativo: estrelas em posições fixas (iguais no servidor e no navegador). */
const stars = Array.from({ length: 90 }, (_, i) => ({
  left: (i * 61.8 + 7) % 100,
  top: (i * 37.7 + (i % 7) * 3) % 100,
  size: i % 11 === 0 ? 3 : i % 4 === 0 ? 2 : 1,
  delay: (i % 13) * 0.6,
}));

export default function Sky() {
  return (
    <div className="sky no-print" aria-hidden="true">
      {stars.map((s, i) => (
        <i key={i} style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }} />
      ))}
    </div>
  );
}
