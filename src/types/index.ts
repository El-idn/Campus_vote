export type UserRole = 'student' | 'candidate' | 'admin'

export type ElectionCategory =
  | 'sug'
  | 'faculty'
  | 'department'
  | 'hostel'
  | 'association'

export type ElectionStatus = 'upcoming' | 'active' | 'closed'

export interface User {
  id: string
  email: string
  matricNumber: string
  fullName: string
  institutionId: string
  facultyId?: string
  role: UserRole
  password?: string
}

export interface Institution {
  id: string
  name: string
  shortName: string
  location: string
}

export interface Faculty {
  id: string
  institutionId: string
  name: string
}

export interface Election {
  id: string
  title: string
  description: string
  institutionId: string
  facultyId?: string
  category: ElectionCategory
  status: ElectionStatus
  startsAt: string
  endsAt: string
  published: boolean
  totalEligibleVoters: number
  totalVotes: number
  rules?: string
}

export interface Candidate {
  id: string
  electionId: string
  userId: string
  fullName: string
  position: string
  imageUrl: string
  biography: string
  manifesto: string
  agenda: string[]
  department: string
  voteCount: number
  approved: boolean
}

export interface Vote {
  id: string
  userId: string
  electionId: string
  candidateId: string
  castAt: string
}

export interface ElectionWithCandidates extends Election {
  candidates: Candidate[]
  institution?: Institution
  faculty?: Faculty
}

export interface ElectionFilters {
  status?: ElectionStatus
  institutionId?: string
  facultyId?: string
  category?: ElectionCategory
  q?: string
}

export interface PlatformStats {
  activeElections: number
  totalVotes: number
  institutionsOnboarded: number
  registeredStudents: number
}

export interface ElectionResults {
  election: Election
  candidates: Candidate[]
  turnoutPercentage: number
  totalVotes: number
  totalEligibleVoters: number
  abstentionCount: number
}

export interface AuthResponse {
  user: User
  token: string
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  read: boolean
  createdAt: string
}

export interface ActivityLog {
  id: string
  action: string
  description: string
  timestamp: string
  actor: string
}

export interface AdminAnalytics {
  activeElections: number
  totalVotesToday: number
  averageTurnout: number
  electionsByInstitution: { name: string; count: number }[]
  votesByCategory: { category: string; votes: number }[]
  recentActivity: ActivityLog[]
}

export interface CreateElectionInput {
  title: string
  description: string
  institutionId: string
  facultyId?: string
  category: ElectionCategory
  startsAt: string
  endsAt: string
  rules?: string
}

export interface CreateCandidateInput {
  electionId: string
  fullName: string
  position: string
  imageUrl: string
  biography: string
  manifesto: string
  agenda: string[]
  department: string
}
