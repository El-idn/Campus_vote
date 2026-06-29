import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Plus, Check, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { PageHeader } from '@/components/shared/PageHeader'
import { Skeleton } from '@/components/ui/skeleton'
import { adminService } from '@/services/api'
import { toast } from '@/hooks/use-toast'

const candidateSchema = z.object({
  fullName: z.string().min(2),
  position: z.string().min(2),
  imageUrl: z.string().url('Enter valid image URL'),
  biography: z.string().min(10),
  manifesto: z.string().min(10),
  department: z.string().min(2),
  agenda: z.string().min(2),
})

type CandidateForm = z.infer<typeof candidateSchema>

export default function AdminCandidatesPage() {
  const { id: electionId } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)

  const { data: candidates = [], isLoading } = useQuery({
    queryKey: ['admin-candidates', electionId],
    queryFn: () => adminService.getCandidates(electionId!),
    enabled: !!electionId,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CandidateForm>({
    resolver: zodResolver(candidateSchema),
  })

  const createMutation = useMutation({
    mutationFn: (data: CandidateForm) =>
      adminService.createCandidate({
        electionId: electionId!,
        ...data,
        agenda: data.agenda.split(',').map((s) => s.trim()),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidates', electionId] })
      setDialogOpen(false)
      reset()
      toast({ title: 'Candidate added' })
    },
  })

  const approveMutation = useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) =>
      adminService.updateCandidate(id, { approved }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidates', electionId] })
      toast({ title: 'Candidate updated' })
    },
  })

  return (
    <div>
      <Button variant="ghost" className="mb-4" asChild>
        <Link to="/admin/elections">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Elections
        </Link>
      </Button>

      <PageHeader title="Candidate Approval" description="Manage and approve election candidates">
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Candidate
        </Button>
      </PageHeader>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {candidates.map((candidate) => (
            <Card key={candidate.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <Avatar className="h-14 w-14">
                  <AvatarImage src={candidate.imageUrl} alt={candidate.fullName} loading="lazy" />
                  <AvatarFallback>
                    {candidate.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{candidate.fullName}</h3>
                    <Badge variant={candidate.approved ? 'success' : 'warning'}>
                      {candidate.approved ? 'Approved' : 'Pending'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {candidate.position} · {candidate.department}
                  </p>
                </div>
                <div className="flex gap-2">
                  {!candidate.approved && (
                    <Button
                      size="sm"
                      onClick={() => approveMutation.mutate({ id: candidate.id, approved: true })}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  {candidate.approved && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => approveMutation.mutate({ id: candidate.id, approved: false })}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Candidate</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={handleSubmit((data) => createMutation.mutate(data))}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input {...register('fullName')} />
              {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Position</Label>
              <Input {...register('position')} />
            </div>
            <div className="space-y-2">
              <Label>Department</Label>
              <Input {...register('department')} />
            </div>
            <div className="space-y-2">
              <Label>Image URL</Label>
              <Input {...register('imageUrl')} placeholder="https://..." />
            </div>
            <div className="space-y-2">
              <Label>Biography</Label>
              <Input {...register('biography')} />
            </div>
            <div className="space-y-2">
              <Label>Manifesto</Label>
              <Input {...register('manifesto')} />
            </div>
            <div className="space-y-2">
              <Label>Agenda (comma-separated)</Label>
              <Input {...register('agenda')} placeholder="Item 1, Item 2, Item 3" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                Add Candidate
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
