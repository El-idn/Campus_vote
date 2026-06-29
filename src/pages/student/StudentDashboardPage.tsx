import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/PageHeader'
import { EmptyState } from '@/components/shared/EmptyState'
import { ElectionGridSkeleton } from '@/components/shared/SkeletonLoader'
import { electionService, voteService } from '@/services/api'
import { useAuthStore } from '@/store/authStore'
import { formatDate, getCategoryLabel } from '@/utils/format'

export default function StudentDashboardPage() {
  const { user } = useAuthStore()

  const { data: elections = [], isLoading } = useQuery({
    queryKey: ['elections', { status: 'active' }],
    queryFn: () => electionService.getAll({ status: 'active' }),
  })

  const { data: votedElections = [] } = useQuery({
    queryKey: ['my-votes'],
    queryFn: voteService.getMyVotes,
  })

  const pending = elections.filter((e) => !votedElections.includes(e.id))
  const voted = elections.filter((e) => votedElections.includes(e.id))

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.fullName?.split(' ')[0] || 'Student'}`}
        description="Participate in active campus elections"
      />

      <section className="mb-10">
        <h2 className="mb-4 text-lg font-semibold">Vote Now</h2>
        {isLoading ? (
          <ElectionGridSkeleton count={2} />
        ) : pending.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {pending.map((election) => (
              <Card key={election.id} className="glass-card">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{election.title}</CardTitle>
                    <Badge variant="success">Active</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {getCategoryLabel(election.category)} · Ends {formatDate(election.endsAt)}
                  </p>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <Link to={`/vote/${election.id}`}>Cast Your Vote</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            title="All caught up!"
            description="You've voted in all active elections. Check results below."
          />
        )}
      </section>

      {voted.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold">Already Voted</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {voted.map((election) => (
              <Card key={election.id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">{election.title}</p>
                      <p className="text-sm text-muted-foreground">Vote recorded</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/results/${election.id}`}>Results</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
