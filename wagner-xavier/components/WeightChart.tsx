import { day } from '@/lib/format'

export default function WeightChart({ data }: { data: { taken_on: string; weight: number | null }[] }) {
  const pts = data.filter((d) => d.weight !== null).sort((a, b) => a.taken_on.localeCompare(b.taken_on)).slice(-20)
  if (pts.length < 2) return <p className="text-sm text-slate-500">Registre ao menos duas pesagens para ver o gráfico.</p>
  const ys = pts.map((p) => p.weight!)
  const min = Math.min(...ys) - 1, max = Math.max(...ys) + 1
  const x = (i: number) => 10 + (i * 580) / (pts.length - 1)
  const y = (v: number) => 150 - ((v - min) / (max - min)) * 130
  return (
    <figure>
      <svg viewBox="0 0 600 160" className="w-full" role="img" aria-label={`Peso: de ${ys[0]} kg a ${ys.at(-1)} kg`}>
        <polyline fill="none" stroke="#2da5de" strokeWidth="3" points={ys.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
        {ys.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="4" fill="#05286f"><title>{`${day(pts[i].taken_on)}: ${v} kg`}</title></circle>)}
      </svg>
      <figcaption className="flex justify-between text-xs text-slate-500">
        <span>{day(pts[0].taken_on)} · {ys[0]} kg</span><span>{day(pts.at(-1)!.taken_on)} · {ys.at(-1)} kg</span>
      </figcaption>
    </figure>
  )
}
