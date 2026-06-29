export const API_BASE = '/api'

export const DEMO_ACCOUNTS = {
  student: { email: 'student@unilag.edu.ng', password: 'demo1234' },
  candidate: { email: 'candidate@unilag.edu.ng', password: 'demo1234' },
  admin: { email: 'admin@campusvote.ng', password: 'admin1234' },
} as const

export const ELECTION_CATEGORIES = [
  { value: 'sug', label: 'SUG' },
  { value: 'faculty', label: 'Faculty' },
  { value: 'department', label: 'Department' },
  { value: 'hostel', label: 'Hostel' },
  { value: 'association', label: 'Association' },
] as const

export const ELECTION_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'closed', label: 'Closed' },
] as const
