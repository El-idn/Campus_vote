import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CandidateCard } from '@/components/candidates/CandidateCard'
import { CountdownTimer } from '@/components/voting/CountdownTimer'
import { VoteConfirmDialog } from '@/components/voting/VoteConfirmDialog'
import { PageHeader } from '@/components/shared/PageHeader'
import { ElectionGridSkeleton } from '@/components/shared/SkeletonLoader'
import { electionService, voteService } from '@/services/api'
import { toast } from '@/hooks/use-toast'

export default function VotingPage() {
  const { electionId } = useParams<{ electionId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [voted, setVoted] = useState(false)

  const { data: election, isLoading } = useQuery({
    queryKey: ['election', electionId],
    queryFn: () => electionService.getById(electionId!),
    enabled: !!electionId,
  })

  const { data: voteStatus } = useQuery({
    queryKey: ['vote-status', electionId],
    queryFn: () => voteService.getStatus(electionId!),
    enabled: !!electionId,
  })

  const voteMutation = useMutation({
    mutationFn: () => voteService.cast(electionId!, selectedId!),
    onSuccess: () => {
      setVoted(true)
      setSelectedId(null)
      setConfirmOpen(false)
      queryClient.invalidateQueries({ queryKey: ['my-votes'] })
      queryClient.invalidateQueries({ queryKey: ['results', electionId] })
      toast({ title: 'Vote recorded!', description: 'Your anonymous vote has been submitted.' })
    },
    onError: (error: Error) => {
      toast({ title: 'Vote failed', description: error.message, variant: 'destructive' })
      setConfirmOpen(false)
    },
  })

  if (isLoading) return <div className="max-w-2xl mx-auto"><ElectionGridSkeleton count={1} /></div>
  if (!election) return <div className="text-center py-12">Election not found</div>

  if (voteStatus?.hasVoted || voted) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <CheckCircle className="mx-auto h-16 w-16 text-primary" />
        <h2 className="mt-4 text-2xl font-bold">Vote Submitted</h2>
        <p className="mt-2 text-muted-foreground">
          Thank you for participating. Your vote is anonymous and secure.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link to={`/results/${electionId}`}>View Results</Link>
          </Button>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  if (election.status !== 'active') {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h2 className="text-xl font-bold">Election Not Active</h2>
        <p className="mt-2 text-muted-foreground">This election is not currently open for voting.</p>
        <Button className="mt-4" asChild>
          <Link to="/dashboard">Back to Dashboard</Link>
        </Button>
      </div>
    )
  }

  const selectedCandidate = election.candidates?.find((c) => c.id === selectedId)

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={election.title} description="Select your preferred candidate" />

      <div className="mb-8">
        <CountdownTimer endDate={election.endsAt} />
      </div>

      <div className="space-y-4">
        {election.candidates?.map((candidate) => (
          <CandidateCard
            key={candidate.id}
            candidate={candidate}
            selectable
            selected={selectedId === candidate.id}
            onSelect={setSelectedId}
          />
        ))}
      </div>

      <div className="mt-8 flex justify-end">
        <Button
          size="lg"
          disabled={!selectedId}
          onClick={() => setConfirmOpen(true)}
        >
          Submit Vote
        </Button>
      </div>

      <VoteConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        candidateName={selectedCandidate?.fullName || ''}
        onConfirm={() => voteMutation.mutate()}
        loading={voteMutation.isPending}
      />
    </div>
  )
}
