import {
  institutions,
  faculties,
  users,
  elections,
  candidates,
  votes,
  notifications,
  activityLogs,
} from './fixtures/seed'
import type {
  User,
  Election,
  Candidate,
  Vote,
  Notification,
  CreateElectionInput,
  CreateCandidateInput,
} from '@/types'

function clone<T>(data: T): T {
  return structuredClone(data)
}

class MockStore {
  institutions = clone(institutions)
  faculties = clone(faculties)
  users = clone(users)
  elections = clone(elections)
  candidates = clone(candidates)
  votes = clone(votes)
  notifications = clone(notifications)
  activityLogs = clone(activityLogs)

  findUserByEmail(email: string): User | undefined {
    return this.users.find((u) => u.email.toLowerCase() === email.toLowerCase())
  }

  findUserByToken(token: string): User | undefined {
    const userId = token.replace('mock-token-', '')
    return this.users.find((u) => u.id === userId)
  }

  hasVoted(userId: string, electionId: string): boolean {
    return this.votes.some((v) => v.userId === userId && v.electionId === electionId)
  }

  castVote(userId: string, electionId: string, candidateId: string): Vote {
    const vote: Vote = {
      id: `vote-${Date.now()}`,
      userId,
      electionId,
      candidateId,
      castAt: new Date().toISOString(),
    }
    this.votes.push(vote)

    const election = this.elections.find((e) => e.id === electionId)
    const candidate = this.candidates.find((c) => c.id === candidateId)
    if (election) election.totalVotes += 1
    if (candidate) candidate.voteCount += 1

    return vote
  }

  createElection(input: CreateElectionInput): Election {
    const election: Election = {
      id: `el-${Date.now()}`,
      ...input,
      status: 'upcoming',
      published: false,
      totalEligibleVoters: 1000,
      totalVotes: 0,
    }
    this.elections.push(election)
    this.activityLogs.unshift({
      id: `act-${Date.now()}`,
      action: 'Election Created',
      description: `${election.title} was created`,
      timestamp: new Date().toISOString(),
      actor: 'Election Administrator',
    })
    return election
  }

  updateElection(id: string, updates: Partial<Election>): Election | undefined {
    const index = this.elections.findIndex((e) => e.id === id)
    if (index === -1) return undefined
    this.elections[index] = { ...this.elections[index], ...updates }
    return this.elections[index]
  }

  deleteElection(id: string): boolean {
    const index = this.elections.findIndex((e) => e.id === id)
    if (index === -1) return false
    this.elections.splice(index, 1)
    this.candidates = this.candidates.filter((c) => c.electionId !== id)
    return true
  }

  createCandidate(input: CreateCandidateInput): Candidate {
    const candidate: Candidate = {
      id: `cand-${Date.now()}`,
      userId: `user-${Date.now()}`,
      voteCount: 0,
      approved: false,
      ...input,
    }
    this.candidates.push(candidate)
    return candidate
  }

  updateCandidate(id: string, updates: Partial<Candidate>): Candidate | undefined {
    const index = this.candidates.findIndex((c) => c.id === id)
    if (index === -1) return undefined
    this.candidates[index] = { ...this.candidates[index], ...updates }
    return this.candidates[index]
  }

  getUserNotifications(userId: string): Notification[] {
    return this.notifications.filter((n) => n.userId === userId)
  }
}

export const mockStore = new MockStore()
