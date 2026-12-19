'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function ProgressChart({ data }: { data: any[] }) {
  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-dark-500 text-sm">
        Nenhum dado de progresso registrado
      </div>
    )
  }

  const chartData = data.map(d => ({
    date: format(new Date(d.date), 'dd/MM', { locale: ptBR }),
    peso: d.weight,
    gordura: d.bodyFat,
  })).filter(d => d.peso)

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
        <Tooltip
          contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
          labelStyle={{ color: '#94a3b8', fontSize: 12 }}
          itemStyle={{ color: '#f97316', fontSize: 12 }}
        />
        <Line
          type="monotone"
          dataKey="peso"
          stroke="#f97316"
          strokeWidth={2}
          dot={{ fill: '#f97316', strokeWidth: 0, r: 3 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
