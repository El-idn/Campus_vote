import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, Users, Building2 } from 'lucide-react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Election } from '@/types'
import { formatDate, formatNumber, getCategoryLabel, getStatusColor } from '@/utils/format'

interface ElectionCardProps {
  election: Election & { institution?: { shortName: string; name: string } }
  showVoteButton?: boolean
}

export function ElectionCard({ election, showVoteButton = true }: ElectionCardProps) {
  const institutionName = election.institution?.shortName || 'Campus'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="glass-card h-full overflow-hidden transition-shadow hover:shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <Badge variant="outline" className={getStatusColor(election.status)}>
              {election.status}
            </Badge>
            <Badge variant="secondary">{getCategoryLabel(election.category)}</Badge>
          </div>
          <CardTitle className="mt-3 line-clamp-2 text-lg">{election.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="line-clamp-2 text-sm text-muted-foreground">{election.description}</p>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Building2 className="h-4 w-4" />
              {institutionName}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Ends {formatDate(election.endsAt)}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {formatNumber(election.totalVotes)} votes
            </span>
          </div>
        </CardContent>
        <CardFooter className="gap-2">
          <Button variant="outline" className="flex-1" asChild>
            <Link to={`/elections/${election.id}`}>View Details</Link>
          </Button>
          {showVoteButton && election.status === 'active' && (
            <Button className="flex-1" asChild>
              <Link to={`/vote/${election.id}`}>Vote Now</Link>
            </Button>
          )}
        </CardFooter>
      </Card>
    </motion.div>
  )
}
