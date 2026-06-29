import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Vote, Users, TrendingUp, Activity } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AnimatedCounter } from '@/components/charts/AnimatedCounter'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatsSkeleton } from '@/components/shared/SkeletonLoader'
import { adminService } from '@/services/api'
import { formatDateTime } from '@/utils/format'

export default function AdminDashboardPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: adminService.getAnalytics,
  })

  const statCards = [
    { label: 'Active Elections', value: analytics?.activeElections ?? 0, icon: Vote },
    { label: 'Votes Today', value: analytics?.totalVotesToday ?? 0, icon: Users },
    { label: 'Avg Turnout', value: analytics?.averageTurnout ?? 0, icon: TrendingUp, suffix: '%' },
    { label: 'Recent Activity', value: analytics?.recentActivity?.length ?? 0, icon: Activity },
  ]

  return (
    <div>
      <PageHeader title="Admin Dashboard" description="Monitor and manage campus elections">
        <Button asChild>
          <Link to="/admin/elections">Manage Elections</Link>
        </Button>
      </PageHeader>

      {isLoading ? (
        <StatsSkeleton />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card key={stat.label} className="stat-card">
              <CardContent className="flex items-center gap-4 p-6">
                <stat.icon className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold">
                    <AnimatedCounter value={stat.value} />
                    {stat.suffix}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics?.recentActivity?.map((log) => (
              <div
                key={log.id}
                className="flex items-start justify-between border-b pb-4 last:border-0"
              >
                <div>
                  <p className="font-medium">{log.action}</p>
                  <p className="text-sm text-muted-foreground">{log.description}</p>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  <p>{log.actor}</p>
                  <p>{formatDateTime(log.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
