'use client'

import { BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { DistributionItem } from '@/lib/queries/aggregations'

export default function ChartByCategory({ data }: { data: DistributionItem[] }) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-zinc-500 text-sm font-medium italic">
        Keine Kategoriendaten in den letzten 30 Tagen.
      </div>
    )
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
          <XAxis type="number" stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis
            dataKey="name"
            type="category"
            stroke="#71717a"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            width={85}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '0.75rem' }}
            itemStyle={{ fontSize: '13px', color: '#f4f4f5' }}
            /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
            formatter={(value: any) => [`${value} Std.`, 'Dauer']}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={20}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
