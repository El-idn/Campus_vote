import { useQuery } from '@tanstack/react-query'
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatsSkeleton } from '@/components/shared/SkeletonLoader'
import { adminService } from '@/services/api'
import { formatDateTime } from '@/utils/format'
import { useChartTheme } from '@/hooks/use-chart-theme'

const COLORS = ['#1e4d45', '#2a6b5f', '#ca8a04', '#2563eb', '#9333ea']

export default function AdminAnalyticsPage() {
  const chartTheme = useChartTheme()
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: adminService.getAnalytics,
  })

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Analytics" description="Election insights and trends" />
        <StatsSkeleton />
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Analytics Dashboard" description="Institution-level election insights" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Elections by Institution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics?.electionsByInstitution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                <XAxis dataKey="name" tick={{ fill: chartTheme.axis }} />
                <YAxis tick={{ fill: chartTheme.axis }} />
                <Tooltip contentStyle={chartTheme.tooltip} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {(analytics?.electionsByInstitution || []).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Votes by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics?.votesByCategory || []}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                <XAxis dataKey="category" tick={{ fill: chartTheme.axis }} />
                <YAxis tick={{ fill: chartTheme.axis }} />
                <Tooltip contentStyle={chartTheme.tooltip} />
                <Bar dataKey="votes" fill="#1e4d45" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Activity Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium">Action</th>
                  <th className="pb-3 font-medium">Description</th>
                  <th className="pb-3 font-medium">Actor</th>
                  <th className="pb-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {analytics?.recentActivity?.map((log) => (
                  <tr key={log.id} className="border-b last:border-0">
                    <td className="py-3 font-medium">{log.action}</td>
                    <td className="py-3 text-muted-foreground">{log.description}</td>
                    <td className="py-3">{log.actor}</td>
                    <td className="py-3 text-muted-foreground">{formatDateTime(log.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
