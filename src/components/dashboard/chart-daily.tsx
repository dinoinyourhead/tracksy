'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { DailyHour } from '@/lib/queries/aggregations'

export default function ChartDaily({ data }: { data: DailyHour[] }) {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
          <XAxis 
            dataKey="dateStr" 
            stroke="#71717a" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
          />
          <YAxis 
            stroke="#71717a" 
            fontSize={11} 
            tickLine={false} 
            axisLine={false} 
            tickFormatter={(value) => `${value}h`}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '0.75rem' }}
            labelStyle={{ color: '#a1a1aa', fontWeight: 'bold', fontSize: '12px' }}
            itemStyle={{ color: '#6366f1', fontSize: '13px' }}
            /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
            formatter={(value: any) => [`${value} Std.`, 'Dauer']}
          />
          <Bar dataKey="hours" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
