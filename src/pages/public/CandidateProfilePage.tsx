import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { candidateService } from '@/services/api'
import { getCategoryLabel } from '@/utils/format'

export default function CandidateProfilePage() {
  const { id } = useParams<{ id: string }>()

  const { data: candidate, isLoading } = useQuery({
    queryKey: ['candidate', id],
    queryFn: () => candidateService.getById(id!),
    enabled: !!id,
  })

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8 space-y-6">
        <Skeleton className="h-8 w-32" />
        <div className="flex gap-6">
          <Skeleton className="h-32 w-32 rounded-full" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
      </div>
    )
  }

  if (!candidate) return <div className="container mx-auto px-4 py-8">Candidate not found</div>

  const initials = candidate.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2)

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <Button variant="ghost" className="mb-6" asChild>
        <Link to={candidate.election ? `/elections/${candidate.election.id}` : '/explore'}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Election
        </Link>
      </Button>

      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <Avatar className="h-32 w-32">
          <AvatarImage src={candidate.imageUrl} alt={candidate.fullName} loading="lazy" />
          <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold">{candidate.fullName}</h1>
          <p className="mt-1 text-lg text-primary">{candidate.position}</p>
          <p className="text-muted-foreground">{candidate.department}</p>
          {candidate.election && (
            <div className="mt-3 flex gap-2">
              <Badge variant="secondary">{getCategoryLabel(candidate.election.category)}</Badge>
              <Badge>{candidate.election.status}</Badge>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Biography</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="leading-relaxed text-muted-foreground">{candidate.biography}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Manifesto</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="leading-relaxed">{candidate.manifesto}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Campaign Agenda</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {candidate.agenda.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
