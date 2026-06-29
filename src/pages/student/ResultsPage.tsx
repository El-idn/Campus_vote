import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Users, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { AnimatedCounter } from '@/components/charts/AnimatedCounter'
import { CandidateBarChart } from '@/components/charts/CandidateBarChart'
import { TurnoutPieChart } from '@/components/charts/TurnoutPieChart'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatsSkeleton } from '@/components/shared/SkeletonLoader'
import { electionService } from '@/services/api'
import { formatNumber } from '@/utils/format'

export default function ResultsPage() {
  const { electionId } = useParams<{ electionId: string }>()

  const { data: results, isLoading } = useQuery({
    queryKey: ['results', electionId],
    queryFn: () => electionService.getResults(electionId!),
    enabled: !!electionId,
    refetchInterval: 5000,
  })

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <StatsSkeleton />
      </div>
    )
  }

  if (!results) return <div className="container mx-auto px-4 py-8">Results not available</div>

  const chartData = results.candidates.map((c) => ({
    name: c.fullName.split(' ')[0],
    votes: c.voteCount,
  }))

  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title={`${results.election.title} — Live Results`}
        description="Results update in real-time"
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card className="stat-card">
          <CardContent className="flex items-center gap-3 p-6">
            <Users className="h-8 w-8 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Total Votes</p>
              <p className="text-2xl font-bold">
                <AnimatedCounter value={results.totalVotes} />
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="flex items-center gap-3 p-6">
            <TrendingUp className="h-8 w-8 text-accent" />
            <div>
              <p className="text-sm text-muted-foreground">Turnout</p>
              <p className="text-2xl font-bold">{results.turnoutPercentage}%</p>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-2">Participation</p>
            <Progress value={results.turnoutPercentage} />
            <p className="mt-2 text-xs text-muted-foreground">
              {formatNumber(results.totalVotes)} of {formatNumber(results.totalEligibleVoters)} eligible
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Candidate Rankings</CardTitle>
          </CardHeader>
          <CardContent>
            <CandidateBarChart data={chartData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Turnout Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <TurnoutPieChart voted={results.totalVotes} abstained={results.abstentionCount} />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Leaderboard</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {results.candidates.map((candidate, index) => {
              const percentage =
                results.totalVotes > 0
                  ? Math.round((candidate.voteCount / results.totalVotes) * 100)
                  : 0
              return (
                <motion.div
                  key={candidate.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-4"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                    {index + 1}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{candidate.fullName}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{percentage}%</Badge>
                        <span className="text-sm text-muted-foreground">
                          {formatNumber(candidate.voteCount)} votes
                        </span>
                      </div>
                    </div>
                    <Progress value={percentage} className="mt-2" />
                  </div>
                </motion.div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
