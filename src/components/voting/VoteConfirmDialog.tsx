import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Shield } from 'lucide-react'

interface VoteConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  candidateName: string
  onConfirm: () => void
  loading?: boolean
}

export function VoteConfirmDialog({
  open,
  onOpenChange,
  candidateName,
  onConfirm,
  loading,
}: VoteConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Confirm Your Vote
          </DialogTitle>
          <DialogDescription>
            You are about to vote for <strong>{candidateName}</strong>. Your vote is anonymous and
            cannot be changed once submitted.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={loading}>
            {loading ? 'Submitting...' : 'Confirm Vote'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
