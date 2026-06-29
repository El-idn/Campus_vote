import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Vote, Users, Building2, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ElectionCard } from '@/components/elections/ElectionCard'
import { AnimatedCounter } from '@/components/charts/AnimatedCounter'
import { StatsSkeleton, ElectionGridSkeleton } from '@/components/shared/SkeletonLoader'
import { statsService, electionService } from '@/services/api'

export default function LandingPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['platform-stats'],
    queryFn: statsService.getPlatform,
  })

  const { data: elections = [], isLoading: electionsLoading } = useQuery({
    queryKey: ['elections', { status: 'active' }],
    queryFn: () => electionService.getAll({ status: 'active' }),
  })

  const featured = elections.slice(0, 3)

  const statItems = [
    { label: 'Active Elections', value: stats?.activeElections ?? 0, icon: Vote },
    { label: 'Total Votes Cast', value: stats?.totalVotes ?? 0, icon: Users },
    { label: 'Institutions', value: stats?.institutionsOnboarded ?? 0, icon: Building2 },
    { label: 'Registered Students', value: stats?.registeredStudents ?? 0, icon: Shield },
  ]

  return (
    <div>
      <section className="gradient-hero px-4 py-20 md:py-28">
        <div className="container mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl"
          >
            Secure Digital Elections for{' '}
            <span className="text-primary">Nigerian Campuses</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground"
          >
            Participate in transparent, mobile-friendly student elections. Vote securely,
            track real-time results, and make your voice heard on campus.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Button size="lg" asChild>
              <Link to="/explore">Vote Now</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/login?role=admin">Create Election</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <h2 className="mb-8 text-center text-2xl font-bold">Platform at a Glance</h2>
        {statsLoading ? (
          <StatsSkeleton />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statItems.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="stat-card text-center"
              >
                <item.icon className="mx-auto mb-3 h-8 w-8 text-primary" />
                <div className="text-3xl font-bold text-primary">
                  <AnimatedCounter value={item.value} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{item.label}</p>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-muted/30 px-4 py-16">
        <div className="container mx-auto">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">Featured Elections</h2>
            <Button variant="outline" asChild>
              <Link to="/explore">View All</Link>
            </Button>
          </div>
          {electionsLoading ? (
            <ElectionGridSkeleton count={3} />
          ) : featured.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((election) => (
                <ElectionCard key={election.id} election={election} />
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground">No active elections at the moment.</p>
          )}
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold">Why CampusVote NG?</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {[
            { title: 'Secure & Anonymous', desc: 'Your vote is protected and cannot be traced back to you.' },
            { title: 'Real-Time Results', desc: 'Watch live vote counts and turnout as elections unfold.' },
            { title: 'Mobile-First', desc: 'Optimized for Nigerian students voting from any device.' },
          ].map((item) => (
            <div key={item.title} className="glass-card rounded-xl p-6">
              <h3 className="font-semibold text-primary">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
