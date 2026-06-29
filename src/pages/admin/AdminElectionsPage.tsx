import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Users } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PageHeader } from '@/components/shared/PageHeader'
import { Skeleton } from '@/components/ui/skeleton'
import { adminService, institutionService } from '@/services/api'
import { ELECTION_CATEGORIES } from '@/lib/constants'
import { toast } from '@/hooks/use-toast'
import { formatDate, getCategoryLabel, getStatusColor } from '@/utils/format'
import type { CreateElectionInput } from '@/types'

const electionSchema = z.object({
  title: z.string().min(3, 'Title required'),
  description: z.string().min(10, 'Description required'),
  institutionId: z.string().min(1, 'Select institution'),
  category: z.enum(['sug', 'faculty', 'department', 'hostel', 'association']),
  startsAt: z.string().min(1, 'Start date required'),
  endsAt: z.string().min(1, 'End date required'),
  rules: z.string().optional(),
})

type ElectionForm = z.infer<typeof electionSchema>

export default function AdminElectionsPage() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)

  const { data: elections = [], isLoading } = useQuery({
    queryKey: ['admin-elections'],
    queryFn: adminService.getElections,
  })

  const { data: institutions = [] } = useQuery({
    queryKey: ['institutions'],
    queryFn: institutionService.getAll,
  })

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ElectionForm>({
    resolver: zodResolver(electionSchema),
  })

  const createMutation = useMutation({
    mutationFn: (data: CreateElectionInput) => adminService.createElection(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-elections'] })
      setDialogOpen(false)
      reset()
      toast({ title: 'Election created' })
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    },
  })

  const publishMutation = useMutation({
    mutationFn: (id: string) =>
      adminService.updateElection(id, { published: true, status: 'active' as const }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-elections'] })
      toast({ title: 'Election published' })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminService.deleteElection(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-elections'] })
      toast({ title: 'Election deleted' })
    },
  })

  return (
    <div>
      <PageHeader title="Election Management" description="Create and manage campus elections">
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Election
        </Button>
      </PageHeader>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {elections.map((election) => (
            <Card key={election.id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{election.title}</h3>
                    <Badge className={getStatusColor(election.status)}>{election.status}</Badge>
                    {election.published && <Badge variant="success">Published</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {election.institution?.shortName} · {getCategoryLabel(election.category)} ·{' '}
                    {formatDate(election.startsAt)} — {formatDate(election.endsAt)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {election.candidateCount} candidates · {election.totalVotes} votes
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/admin/elections/${election.id}/candidates`}>
                      <Users className="mr-1 h-4 w-4" />
                      Candidates
                    </Link>
                  </Button>
                  {!election.published && (
                    <Button size="sm" onClick={() => publishMutation.mutate(election.id)}>
                      Publish
                    </Button>
                  )}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteMutation.mutate(election.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Election</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={handleSubmit((data) => createMutation.mutate(data))}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label>Title</Label>
              <Input {...register('title')} />
              {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input {...register('description')} />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Institution</Label>
              <Select onValueChange={(v) => setValue('institutionId', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {institutions.map((inst) => (
                    <SelectItem key={inst.id} value={inst.id}>
                      {inst.shortName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select onValueChange={(v) => setValue('category', v as ElectionForm['category'])}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {ELECTION_CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Starts At</Label>
                <Input type="datetime-local" {...register('startsAt')} />
              </div>
              <div className="space-y-2">
                <Label>Ends At</Label>
                <Input type="datetime-local" {...register('endsAt')} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
