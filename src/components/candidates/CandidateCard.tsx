import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import type { Candidate } from '@/types'

interface CandidateCardProps {
  candidate: Candidate
  selected?: boolean
  onSelect?: (id: string) => void
  selectable?: boolean
  showVotes?: boolean
}

export function CandidateCard({
  candidate,
  selected,
  onSelect,
  selectable = false,
  showVotes = false,
}: CandidateCardProps) {
  const initials = candidate.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)

  const content = (
    <Card
      className={`overflow-hidden transition-all ${
        selectable ? 'cursor-pointer hover:shadow-md' : ''
      } ${selected ? 'ring-2 ring-primary shadow-md' : ''}`}
      onClick={() => selectable && onSelect?.(candidate.id)}
    >
      <CardContent className="flex gap-4 p-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={candidate.imageUrl} alt={candidate.fullName} loading="lazy" />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold">{candidate.fullName}</h3>
              <p className="text-sm text-primary">{candidate.position}</p>
            </div>
            {showVotes && (
              <Badge variant="success">{candidate.voteCount.toLocaleString()} votes</Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{candidate.department}</p>
          <p className="mt-2 line-clamp-2 text-sm">{candidate.biography}</p>
        </div>
      </CardContent>
    </Card>
  )

  if (selectable) {
    return (
      <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
        {content}
      </motion.div>
    )
  }

  return (
    <motion.div whileHover={{ y: -2 }}>
      <Link to={`/candidates/${candidate.id}`}>{content}</Link>
    </motion.div>
  )
}
