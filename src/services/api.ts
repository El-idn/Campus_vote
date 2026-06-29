import { API_BASE } from '@/lib/constants'
import type {
  AuthResponse,
  Institution,
  Faculty,
  Election,
  ElectionWithCandidates,
  ElectionFilters,
  Candidate,
  PlatformStats,
  ElectionResults,
  Notification,
  AdminAnalytics,
  CreateElectionInput,
  CreateCandidateInput,
} from '@/types'

class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function getToken(): string | null {
  return localStorage.getItem('campusvote_token')
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }))
    throw new ApiError(error.message || 'Request failed', response.status)
  }

  if (response.status === 204) return undefined as T
  return response.json()
}

export const authService = {
  login: (email: string, password: string) =>
    apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (data: {
    email: string
    password: string
    fullName: string
    matricNumber: string
    institutionId: string
    facultyId?: string
  }) =>
    apiFetch<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  verifyMatric: (matricNumber: string, institutionId: string) =>
    apiFetch<{ valid: boolean; message: string }>('/auth/verify-matric', {
      method: 'POST',
      body: JSON.stringify({ matricNumber, institutionId }),
    }),

  forgotPassword: (email: string) =>
    apiFetch<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
}

export const electionService = {
  getAll: (filters: ElectionFilters = {}) => {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value)
    })
    const query = params.toString()
    return apiFetch<Election[]>(`/elections${query ? `?${query}` : ''}`)
  },

  getById: (id: string) => apiFetch<ElectionWithCandidates>(`/elections/${id}`),

  getResults: (id: string) => apiFetch<ElectionResults>(`/elections/${id}/results`),
}

export const candidateService = {
  getById: (id: string) =>
    apiFetch<Candidate & { election?: Election; institution?: Institution }>(
      `/candidates/${id}`
    ),
}

export const voteService = {
  cast: (electionId: string, candidateId: string) =>
    apiFetch<{ message: string; voteId: string }>('/votes', {
      method: 'POST',
      body: JSON.stringify({ electionId, candidateId }),
    }),

  getStatus: (electionId: string) =>
    apiFetch<{ hasVoted: boolean }>(`/votes/status?electionId=${electionId}`),

  getMyVotes: () => apiFetch<string[]>('/votes/my'),
}

export const statsService = {
  getPlatform: () => apiFetch<PlatformStats>('/stats/platform'),
}

export const institutionService = {
  getAll: () => apiFetch<Institution[]>('/institutions'),
  getFaculties: (institutionId?: string) => {
    const query = institutionId ? `?institutionId=${institutionId}` : ''
    return apiFetch<Faculty[]>(`/faculties${query}`)
  },
}

export const notificationService = {
  getAll: () => apiFetch<Notification[]>('/notifications'),
}

export const adminService = {
  getAnalytics: () => apiFetch<AdminAnalytics>('/admin/analytics'),

  getElections: () =>
    apiFetch<(Election & { institution?: Institution; candidateCount: number })[]>(
      '/admin/elections'
    ),

  createElection: (data: CreateElectionInput) =>
    apiFetch<Election>('/admin/elections', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateElection: (
    id: string,
    data: Partial<CreateElectionInput & { published: boolean; status: string }>
  ) =>
    apiFetch<Election>(`/admin/elections/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteElection: (id: string) =>
    apiFetch<{ message: string }>(`/admin/elections/${id}`, { method: 'DELETE' }),

  getCandidates: (electionId: string) =>
    apiFetch<Candidate[]>(`/admin/elections/${electionId}/candidates`),

  createCandidate: (data: CreateCandidateInput) =>
    apiFetch<Candidate>('/admin/candidates', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateCandidate: (id: string, data: Partial<{ approved: boolean }>) =>
    apiFetch<Candidate>(`/admin/candidates/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
}

export { ApiError }
