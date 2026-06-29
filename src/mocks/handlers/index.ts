import { http, HttpResponse, delay } from 'msw'
import { mockStore } from '../store'
import type { User, ElectionFilters, CreateElectionInput, CreateCandidateInput, ElectionStatus } from '@/types'

const LATENCY = 300

function stripPassword(user: User) {
  const { password: _, ...safe } = user
  return safe
}

function getAuthUser(request: Request): User | null {
  const auth = request.headers.get('Authorization')
  if (!auth?.startsWith('Bearer ')) return null
  const token = auth.slice(7)
  const user = mockStore.findUserByToken(token)
  return user ?? null
}

function filterElections(filters: ElectionFilters) {
  let result = [...mockStore.elections]

  if (filters.status) {
    result = result.filter((e) => e.status === filters.status)
  }
  if (filters.institutionId) {
    result = result.filter((e) => e.institutionId === filters.institutionId)
  }
  if (filters.facultyId) {
    result = result.filter((e) => e.facultyId === filters.facultyId)
  }
  if (filters.category) {
    result = result.filter((e) => e.category === filters.category)
  }
  if (filters.q) {
    const q = filters.q.toLowerCase()
    result = result.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q)
    )
  }

  return result
}

export const handlers = [
  http.post('/api/auth/login', async ({ request }) => {
    await delay(LATENCY)
    const body = (await request.json()) as { email: string; password: string }
    const user = mockStore.findUserByEmail(body.email)

    if (!user || user.password !== body.password) {
      return HttpResponse.json({ message: 'Invalid email or password' }, { status: 401 })
    }

    return HttpResponse.json({
      user: stripPassword(user),
      token: `mock-token-${user.id}`,
    })
  }),

  http.post('/api/auth/register', async ({ request }) => {
    await delay(LATENCY)
    const body = (await request.json()) as {
      email: string
      password: string
      fullName: string
      matricNumber: string
      institutionId: string
      facultyId?: string
    }

    if (mockStore.findUserByEmail(body.email)) {
      return HttpResponse.json({ message: 'Email already registered' }, { status: 409 })
    }

    const matricPattern = /^\d{2}\/\d{4}\/\d{3}$/
    if (!matricPattern.test(body.matricNumber)) {
      return HttpResponse.json(
        { message: 'Invalid matric number format. Use XX/XXXX/XXX' },
        { status: 400 }
      )
    }

    const user: User = {
      id: `user-${Date.now()}`,
      email: body.email,
      password: body.password,
      fullName: body.fullName,
      matricNumber: body.matricNumber,
      institutionId: body.institutionId,
      facultyId: body.facultyId,
      role: 'student',
    }

    mockStore.users.push(user)

    return HttpResponse.json({
      user: stripPassword(user),
      token: `mock-token-${user.id}`,
    })
  }),

  http.post('/api/auth/verify-matric', async ({ request }) => {
    await delay(LATENCY)
    const body = (await request.json()) as { matricNumber: string; institutionId: string }
    const matricPattern = /^\d{2}\/\d{4}\/\d{3}$/

    if (!matricPattern.test(body.matricNumber)) {
      return HttpResponse.json({ valid: false, message: 'Invalid matric format' })
    }

    const institution = mockStore.institutions.find((i) => i.id === body.institutionId)
    if (!institution) {
      return HttpResponse.json({ valid: false, message: 'Institution not found' })
    }

    return HttpResponse.json({ valid: true, message: 'Matric number verified' })
  }),

  http.post('/api/auth/forgot-password', async () => {
    await delay(LATENCY)
    return HttpResponse.json({ message: 'Password reset link sent to your email' })
  }),

  http.get('/api/institutions', async () => {
    await delay(LATENCY)
    return HttpResponse.json(mockStore.institutions)
  }),

  http.get('/api/faculties', async ({ request }) => {
    await delay(LATENCY)
    const url = new URL(request.url)
    const institutionId = url.searchParams.get('institutionId')
    let result = mockStore.faculties
    if (institutionId) {
      result = result.filter((f) => f.institutionId === institutionId)
    }
    return HttpResponse.json(result)
  }),

  http.get('/api/stats/platform', async () => {
    await delay(LATENCY)
    const activeElections = mockStore.elections.filter((e) => e.status === 'active').length
    const totalVotes = mockStore.elections.reduce((sum, e) => sum + e.totalVotes, 0)
    return HttpResponse.json({
      activeElections,
      totalVotes,
      institutionsOnboarded: mockStore.institutions.length,
      registeredStudents: mockStore.users.filter((u) => u.role === 'student').length + 12450,
    })
  }),

  http.get('/api/elections', async ({ request }) => {
    await delay(LATENCY)
    const url = new URL(request.url)
    const filters: ElectionFilters = {
      status: (url.searchParams.get('status') as ElectionFilters['status']) || undefined,
      institutionId: url.searchParams.get('institutionId') || undefined,
      facultyId: url.searchParams.get('facultyId') || undefined,
      category: (url.searchParams.get('category') as ElectionFilters['category']) || undefined,
      q: url.searchParams.get('q') || undefined,
    }

    const results = filterElections(filters).map((election) => ({
      ...election,
      institution: mockStore.institutions.find((i) => i.id === election.institutionId),
      faculty: election.facultyId
        ? mockStore.faculties.find((f) => f.id === election.facultyId)
        : undefined,
    }))

    return HttpResponse.json(results)
  }),

  http.get('/api/elections/:id', async ({ params }) => {
    await delay(LATENCY)
    const election = mockStore.elections.find((e) => e.id === params.id)
    if (!election) {
      return HttpResponse.json({ message: 'Election not found' }, { status: 404 })
    }

    const electionCandidates = mockStore.candidates.filter(
      (c) => c.electionId === election.id && c.approved
    )

    return HttpResponse.json({
      ...election,
      candidates: electionCandidates,
      institution: mockStore.institutions.find((i) => i.id === election.institutionId),
      faculty: election.facultyId
        ? mockStore.faculties.find((f) => f.id === election.facultyId)
        : undefined,
    })
  }),

  http.get('/api/candidates/:id', async ({ params }) => {
    await delay(LATENCY)
    const candidate = mockStore.candidates.find((c) => c.id === params.id)
    if (!candidate) {
      return HttpResponse.json({ message: 'Candidate not found' }, { status: 404 })
    }

    const election = mockStore.elections.find((e) => e.id === candidate.electionId)

    return HttpResponse.json({
      ...candidate,
      election,
      institution: election
        ? mockStore.institutions.find((i) => i.id === election.institutionId)
        : undefined,
    })
  }),

  http.get('/api/elections/:id/results', async ({ params }) => {
    await delay(LATENCY)
    const election = mockStore.elections.find((e) => e.id === params.id)
    if (!election) {
      return HttpResponse.json({ message: 'Election not found' }, { status: 404 })
    }

    const electionCandidates = mockStore.candidates
      .filter((c) => c.electionId === election.id && c.approved)
      .sort((a, b) => b.voteCount - a.voteCount)

    const turnoutPercentage =
      election.totalEligibleVoters > 0
        ? Math.round((election.totalVotes / election.totalEligibleVoters) * 1000) / 10
        : 0

    return HttpResponse.json({
      election,
      candidates: electionCandidates,
      turnoutPercentage,
      totalVotes: election.totalVotes,
      totalEligibleVoters: election.totalEligibleVoters,
      abstentionCount: election.totalEligibleVoters - election.totalVotes,
    })
  }),

  http.get('/api/votes/status', async ({ request }) => {
    await delay(LATENCY)
    const user = getAuthUser(request)
    if (!user) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const url = new URL(request.url)
    const electionId = url.searchParams.get('electionId')
    if (!electionId) {
      return HttpResponse.json({ message: 'electionId required' }, { status: 400 })
    }

    return HttpResponse.json({
      hasVoted: mockStore.hasVoted(user.id, electionId),
    })
  }),

  http.get('/api/votes/my', async ({ request }) => {
    await delay(LATENCY)
    const user = getAuthUser(request)
    if (!user) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const userVotes = mockStore.votes
      .filter((v) => v.userId === user.id)
      .map((v) => v.electionId)

    return HttpResponse.json(userVotes)
  }),

  http.post('/api/votes', async ({ request }) => {
    await delay(LATENCY)
    const user = getAuthUser(request)
    if (!user) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const body = (await request.json()) as { electionId: string; candidateId: string }
    const election = mockStore.elections.find((e) => e.id === body.electionId)

    if (!election) {
      return HttpResponse.json({ message: 'Election not found' }, { status: 404 })
    }

    if (election.status !== 'active') {
      return HttpResponse.json({ message: 'Election is not active' }, { status: 400 })
    }

    if (mockStore.hasVoted(user.id, body.electionId)) {
      return HttpResponse.json({ message: 'You have already voted in this election' }, { status: 409 })
    }

    const candidate = mockStore.candidates.find((c) => c.id === body.candidateId)
    if (!candidate || candidate.electionId !== body.electionId) {
      return HttpResponse.json({ message: 'Invalid candidate' }, { status: 400 })
    }

    const vote = mockStore.castVote(user.id, body.electionId, body.candidateId)

    return HttpResponse.json({ message: 'Vote cast successfully', voteId: vote.id })
  }),

  http.get('/api/notifications', async ({ request }) => {
    await delay(LATENCY)
    const user = getAuthUser(request)
    if (!user) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    return HttpResponse.json(mockStore.getUserNotifications(user.id))
  }),

  http.get('/api/admin/analytics', async ({ request }) => {
    await delay(LATENCY)
    const user = getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const activeElections = mockStore.elections.filter((e) => e.status === 'active').length
    const totalVotesToday = mockStore.elections
      .filter((e) => e.status === 'active')
      .reduce((sum, e) => sum + Math.floor(e.totalVotes * 0.15), 0)

    const electionsByInstitution = mockStore.institutions.map((inst) => ({
      name: inst.shortName,
      count: mockStore.elections.filter((e) => e.institutionId === inst.id).length,
    }))

    const votesByCategory = ['sug', 'faculty', 'department', 'hostel', 'association'].map(
      (category) => ({
        category,
        votes: mockStore.elections
          .filter((e) => e.category === category)
          .reduce((sum, e) => sum + e.totalVotes, 0),
      })
    )

    const avgTurnout =
      mockStore.elections.length > 0
        ? Math.round(
            mockStore.elections.reduce(
              (sum, e) =>
                sum + (e.totalEligibleVoters > 0 ? (e.totalVotes / e.totalEligibleVoters) * 100 : 0),
              0
            ) / mockStore.elections.length
          )
        : 0

    return HttpResponse.json({
      activeElections,
      totalVotesToday,
      averageTurnout: avgTurnout,
      electionsByInstitution,
      votesByCategory,
      recentActivity: mockStore.activityLogs.slice(0, 10),
    })
  }),

  http.get('/api/admin/elections', async ({ request }) => {
    await delay(LATENCY)
    const user = getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const results = mockStore.elections.map((election) => ({
      ...election,
      institution: mockStore.institutions.find((i) => i.id === election.institutionId),
      candidateCount: mockStore.candidates.filter((c) => c.electionId === election.id).length,
    }))

    return HttpResponse.json(results)
  }),

  http.post('/api/admin/elections', async ({ request }) => {
    await delay(LATENCY)
    const user = getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = (await request.json()) as CreateElectionInput
    const election = mockStore.createElection(body)
    return HttpResponse.json(election, { status: 201 })
  }),

  http.patch('/api/admin/elections/:id', async ({ params, request }) => {
    await delay(LATENCY)
    const user = getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = (await request.json()) as Partial<CreateElectionInput> & {
      published?: boolean
      status?: ElectionStatus
    }
    const election = mockStore.updateElection(params.id as string, body)
    if (!election) {
      return HttpResponse.json({ message: 'Election not found' }, { status: 404 })
    }
    return HttpResponse.json(election)
  }),

  http.delete('/api/admin/elections/:id', async ({ params, request }) => {
    await delay(LATENCY)
    const user = getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const deleted = mockStore.deleteElection(params.id as string)
    if (!deleted) {
      return HttpResponse.json({ message: 'Election not found' }, { status: 404 })
    }
    return HttpResponse.json({ message: 'Election deleted' })
  }),

  http.get('/api/admin/elections/:id/candidates', async ({ params, request }) => {
    await delay(LATENCY)
    const user = getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const electionCandidates = mockStore.candidates.filter(
      (c) => c.electionId === params.id
    )
    return HttpResponse.json(electionCandidates)
  }),

  http.post('/api/admin/candidates', async ({ request }) => {
    await delay(LATENCY)
    const user = getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = (await request.json()) as CreateCandidateInput
    const candidate = mockStore.createCandidate(body)
    return HttpResponse.json(candidate, { status: 201 })
  }),

  http.patch('/api/admin/candidates/:id', async ({ params, request }) => {
    await delay(LATENCY)
    const user = getAuthUser(request)
    if (!user || user.role !== 'admin') {
      return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    const body = (await request.json()) as Partial<{ approved: boolean }>
    const candidate = mockStore.updateCandidate(params.id as string, body)
    if (!candidate) {
      return HttpResponse.json({ message: 'Candidate not found' }, { status: 404 })
    }
    return HttpResponse.json(candidate)
  }),
]
