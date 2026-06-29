import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { useChartTheme } from '@/hooks/use-chart-theme'

interface TurnoutPieChartProps {
  voted: number
  abstained: number
}

export function TurnoutPieChart({ voted, abstained }: TurnoutPieChartProps) {
  const chartTheme = useChartTheme()
  const colors = ['#1e4d45', chartTheme.abstained]

  const data = [
    { name: 'Voted', value: voted },
    { name: 'Abstained', value: abstained },
  ]

  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={2}
          dataKey="value"
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={chartTheme.tooltip} />
        <Legend wrapperStyle={{ color: chartTheme.axis }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
