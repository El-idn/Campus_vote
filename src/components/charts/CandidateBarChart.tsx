import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { useChartTheme } from '@/hooks/use-chart-theme'

interface CandidateBarChartProps {
  data: { name: string; votes: number }[]
}

const COLORS = ['#1e4d45', '#2a6b5f', '#ca8a04', '#2563eb', '#9333ea']

export function CandidateBarChart({ data }: CandidateBarChartProps) {
  const chartTheme = useChartTheme()

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 60 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
        <XAxis
          dataKey="name"
          angle={-35}
          textAnchor="end"
          height={80}
          tick={{ fontSize: 12, fill: chartTheme.axis }}
        />
        <YAxis tick={{ fontSize: 12, fill: chartTheme.axis }} />
        <Tooltip contentStyle={chartTheme.tooltip} />
        <Bar dataKey="votes" radius={[4, 4, 0, 0]}>
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
