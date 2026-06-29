import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Calendar, Users, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CandidateCard } from '@/components/candidates/CandidateCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { ElectionGridSkeleton } from '@/components/shared/SkeletonLoader'
import { electionService } from '@/services/api'
import { useAuthStore } from '@/store/authStore'
import { formatDate, formatNumber, getCategoryLabel, getStatusColor } from '@/utils/format'

export default function ElectionDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { isAuthenticated } = useAuthStore()

  const { data: election, isLoading } = useQuery({
    queryKey: ['election', id],
    queryFn: () => electionService.getById(id!),
    enabled: !!id,
  })

  if (isLoading) return <div className="container mx-auto px-4 py-8"><ElectionGridSkeleton count={1} /></div>
  if (!election) return <div className="container mx-auto px-4 py-8">Election not found</div>

  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader title={election.title} description={election.description}>
        {election.status === 'active' && (
          isAuthenticated ? (
            <Button asChild>
              <Link to={`/vote/${election.id}`}>Cast Vote</Link>
            </Button>
          ) : (
            <Button asChild>
              <Link to={`/login?returnTo=/vote/${election.id}`}>Login to Vote</Link>
            </Button>
          )
        )}
        <Button variant="outline" asChild>
          <Link to={`/results/${election.id}`}>View Results</Link>
        </Button>
      </PageHeader>

      <div className="mb-8 flex flex-wrap gap-3">
        <Badge className={getStatusColor(election.status)}>{election.status}</Badge>
        <Badge variant="secondary">{getCategoryLabel(election.category)}</Badge>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="stat-card flex items-center gap-3">
          <Building2 className="h-5 w-5 text-primary" />
          <div>
            <p className="text-sm text-muted-foreground">Institution</p>
            <p className="font-medium">{election.institution?.shortName}</p>
          </div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <Calendar className="h-5 w-5 text-primary" />
          <div>
            <p className="text-sm text-muted-foreground">Ends</p>
            <p className="font-medium">{formatDate(election.endsAt)}</p>
          </div>
        </div>
        <div className="stat-card flex items-center gap-3">
          <Users className="h-5 w-5 text-primary" />
          <div>
            <p className="text-sm text-muted-foreground">Votes Cast</p>
            <p className="font-medium">{formatNumber(election.totalVotes)}</p>
          </div>
        </div>
      </div>

      <h2 className="mb-4 text-xl font-semibold">Candidates</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {election.candidates?.map((candidate) => (
          <CandidateCard key={candidate.id} candidate={candidate} />
        ))}
      </div>
    </div>
  )
}
