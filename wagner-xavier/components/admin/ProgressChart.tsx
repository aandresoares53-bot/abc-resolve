'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function ProgressChart({ data }: { data: any[] }) {
  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-dark-500 text-sm">
        Nenhum dado de progresso registrado ainda
      </div>
    )
  }

  const chartData = data
    .filter(d => d.weight)
    .map(d => ({
      date: format(new Date(d.date), 'dd/MM', { locale: ptBR }),
      peso: d.weight,
    }))

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#3a3a3a" />
        <XAxis dataKey="date" tick={{ fill: '#888', fontSize: 11, fontFamily: 'Montserrat' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#888', fontSize: 11, fontFamily: 'Montserrat' }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
        <Tooltip
          contentStyle={{ background: '#1e1e1e', border: '1px solid #3a3a3a', borderRadius: 8, fontFamily: 'Montserrat' }}
          labelStyle={{ color: '#aaa', fontSize: 12 }}
          itemStyle={{ color: '#2da5de', fontSize: 12, fontWeight: 700 }}
          formatter={(v: any) => [`${v} kg`, 'Peso']}
        />
        <Line
          type="monotone"
          dataKey="peso"
          stroke="#2da5de"
          strokeWidth={2.5}
          dot={{ fill: '#2da5de', strokeWidth: 0, r: 4 }}
          activeDot={{ r: 6, fill: '#dd3333' }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
