import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ElectionCard } from '@/components/elections/ElectionCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { EmptyState } from '@/components/shared/EmptyState'
import { ElectionGridSkeleton } from '@/components/shared/SkeletonLoader'
import { electionService, institutionService } from '@/services/api'
import { ELECTION_CATEGORIES } from '@/lib/constants'
import type { ElectionCategory, ElectionStatus } from '@/types'

export default function ExplorePage() {
  const [search, setSearch] = useState('')
  const [institutionId, setInstitutionId] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState<ElectionStatus>('active')

  const { data: institutions = [] } = useQuery({
    queryKey: ['institutions'],
    queryFn: institutionService.getAll,
  })

  const { data: elections = [], isLoading } = useQuery({
    queryKey: ['elections', { status, institutionId, category, q: search }],
    queryFn: () =>
      electionService.getAll({
        status,
        institutionId: institutionId && institutionId !== 'all' ? institutionId : undefined,
        category: category && category !== 'all' ? (category as ElectionCategory) : undefined,
        q: search || undefined,
      }),
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="Explore Elections"
        description="Browse and participate in campus elections across Nigeria"
      />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search elections..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={institutionId} onValueChange={setInstitutionId}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Institution" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Institutions</SelectItem>
            {institutions.map((inst) => (
              <SelectItem key={inst.id} value={inst.id}>
                {inst.shortName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {ELECTION_CATEGORIES.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs value={status} onValueChange={(v) => setStatus(v as ElectionStatus)}>
        <TabsList>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="closed">Closed</TabsTrigger>
        </TabsList>

        <TabsContent value={status} className="mt-6">
          {isLoading ? (
            <ElectionGridSkeleton />
          ) : elections.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {elections.map((election) => (
                <ElectionCard key={election.id} election={election} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No elections found"
              description="Try adjusting your filters or check back later."
              actionLabel="Clear filters"
              onAction={() => {
                setSearch('')
                setInstitutionId('')
                setCategory('')
              }}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
