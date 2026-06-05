'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { DistributionItem } from '@/lib/queries/aggregations'

export default function ChartByProject({ data }: { data: DistributionItem[] }) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-zinc-500 text-sm font-medium italic">
        Keine Projektdaten in den letzten 30 Tagen.
      </div>
    )
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={4}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '0.75rem' }}
            itemStyle={{ fontSize: '13px', color: '#f4f4f5' }}
            /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
            formatter={(value: any, name: any) => [
              `${value} Std.`,
              name || '',
            ]}
          />
          <Legend
            iconType="circle"
            layout="horizontal"
            verticalAlign="bottom"
            align="center"
            wrapperStyle={{ fontSize: '11px', color: '#a1a1aa', paddingTop: '10px' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
