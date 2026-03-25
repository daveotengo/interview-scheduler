import type { Engineer, Candidate, DummyUser, TimeSlot, DayIndex, Minute } from '@/types'
import { ENGINEER_COLORS } from '@/constants'

const DUMMYJSON_BASE = 'https://dummyjson.com'

// ─── Deterministic availability seeding ────────────────────────────────────
// We use the user's id to deterministically seed availability so the app
// always shows consistent data while still pulling from a real API.

function seedAvailability(userId: number, isEngineer: boolean): TimeSlot[] {
  // Predefined realistic availability patterns keyed by (userId % 3)
  const patterns: TimeSlot[][] = [
    // Pattern 0 — morning heavy
    [
      { day: 0, hour: 9, minute: 0 }, { day: 0, hour: 9, minute: 30 },
      { day: 0, hour: 10, minute: 0 }, { day: 0, hour: 10, minute: 30 },
      { day: 0, hour: 14, minute: 0 }, { day: 0, hour: 14, minute: 30 },
      { day: 1, hour: 11, minute: 0 }, { day: 1, hour: 11, minute: 30 },
      { day: 1, hour: 14, minute: 0 }, { day: 1, hour: 14, minute: 30 },
      { day: 1, hour: 15, minute: 0 }, { day: 1, hour: 15, minute: 30 },
      { day: 2, hour: 9, minute: 0 }, { day: 2, hour: 9, minute: 30 },
      { day: 2, hour: 10, minute: 0 },
      { day: 3, hour: 13, minute: 0 }, { day: 3, hour: 13, minute: 30 },
      { day: 3, hour: 14, minute: 0 }, { day: 3, hour: 14, minute: 30 },
      { day: 4, hour: 10, minute: 0 }, { day: 4, hour: 10, minute: 30 },
      { day: 4, hour: 11, minute: 0 },
    ],
    // Pattern 1 — afternoon heavy
    [
      { day: 0, hour: 13, minute: 0 }, { day: 0, hour: 13, minute: 30 },
      { day: 0, hour: 14, minute: 0 }, { day: 0, hour: 14, minute: 30 },
      { day: 1, hour: 9, minute: 0 }, { day: 1, hour: 9, minute: 30 },
      { day: 1, hour: 10, minute: 0 }, { day: 1, hour: 10, minute: 30 },
      { day: 1, hour: 14, minute: 0 }, { day: 1, hour: 14, minute: 30 },
      { day: 1, hour: 15, minute: 0 },
      { day: 2, hour: 11, minute: 0 }, { day: 2, hour: 11, minute: 30 },
      { day: 2, hour: 15, minute: 0 }, { day: 2, hour: 15, minute: 30 },
      { day: 3, hour: 9, minute: 0 }, { day: 3, hour: 9, minute: 30 },
      { day: 3, hour: 10, minute: 0 }, { day: 3, hour: 10, minute: 30 },
      { day: 3, hour: 15, minute: 0 }, { day: 3, hour: 15, minute: 30 },
      { day: 4, hour: 14, minute: 0 }, { day: 4, hour: 14, minute: 30 },
      { day: 4, hour: 15, minute: 0 }, { day: 4, hour: 15, minute: 30 },
    ],
    // Pattern 2 — mixed
    [
      { day: 0, hour: 10, minute: 0 }, { day: 0, hour: 10, minute: 30 },
      { day: 0, hour: 11, minute: 0 }, { day: 0, hour: 11, minute: 30 },
      { day: 1, hour: 14, minute: 0 }, { day: 1, hour: 14, minute: 30 },
      { day: 1, hour: 15, minute: 0 }, { day: 1, hour: 15, minute: 30 },
      { day: 1, hour: 16, minute: 0 }, { day: 1, hour: 16, minute: 30 },
      { day: 2, hour: 9, minute: 0 }, { day: 2, hour: 9, minute: 30 },
      { day: 2, hour: 10, minute: 0 }, { day: 2, hour: 10, minute: 30 },
      { day: 2, hour: 13, minute: 0 }, { day: 2, hour: 13, minute: 30 },
      { day: 3, hour: 11, minute: 0 }, { day: 3, hour: 11, minute: 30 },
      { day: 3, hour: 12, minute: 0 },
      { day: 4, hour: 9, minute: 0 }, { day: 4, hour: 9, minute: 30 },
      { day: 4, hour: 10, minute: 0 }, { day: 4, hour: 10, minute: 30 },
      { day: 4, hour: 15, minute: 0 }, { day: 4, hour: 15, minute: 30 },
    ],
  ]

  // Candidate-specific shorter availability windows
  const candidatePatterns: TimeSlot[][] = [
    [
      { day: 1, hour: 14, minute: 0 }, { day: 1, hour: 14, minute: 30 },
      { day: 1, hour: 15, minute: 0 }, { day: 1, hour: 15, minute: 30 },
      { day: 1, hour: 16, minute: 0 }, { day: 1, hour: 16, minute: 30 },
    ],
    [
      { day: 0, hour: 9, minute: 0 }, { day: 0, hour: 9, minute: 30 },
      { day: 0, hour: 10, minute: 0 }, { day: 0, hour: 10, minute: 30 },
      { day: 3, hour: 13, minute: 0 }, { day: 3, hour: 13, minute: 30 },
      { day: 3, hour: 14, minute: 0 }, { day: 3, hour: 14, minute: 30 },
    ],
    [
      { day: 2, hour: 9, minute: 0 }, { day: 2, hour: 9, minute: 30 },
      { day: 2, hour: 10, minute: 0 }, { day: 2, hour: 10, minute: 30 },
      { day: 4, hour: 14, minute: 0 }, { day: 4, hour: 14, minute: 30 },
      { day: 4, hour: 15, minute: 0 }, { day: 4, hour: 15, minute: 30 },
    ],
  ]

  const pool = isEngineer ? patterns : candidatePatterns
  return pool[userId % pool.length].map((s) => ({
    ...s,
    day: s.day as DayIndex,
    minute: s.minute as Minute,
  }))
}

const CANDIDATE_LABELS = [
  'Tue 2–5 PM',
  'Mon 9–11 AM, Thu 1–3 PM',
  'Wed 9–11 AM, Fri 2–4 PM',
]

const ENGINEER_ROLES = ['Senior Frontend Engineer', 'Backend Engineer', 'Fullstack Engineer']
const CANDIDATE_ROLES = ['Frontend Developer', 'Backend Developer', 'Fullstack Developer']

function getInitials(firstName: string, lastName: string): string {
  return `${firstName[0]}${lastName[0]}`.toUpperCase()
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function fetchEngineers(): Promise<Engineer[]> {
  const res = await fetch(`${DUMMYJSON_BASE}/users?limit=3&skip=0&select=id,firstName,lastName,email,company`)
  if (!res.ok) throw new Error('Failed to fetch engineers')
  const data = await res.json() as { users: DummyUser[] }

  return data.users.map((user, i) => ({
    id: `eng-${user.id}`,
    name: `${user.firstName} ${user.lastName}`,
    role: ENGINEER_ROLES[i % ENGINEER_ROLES.length],
    initials: getInitials(user.firstName, user.lastName),
    email: user.email,
    ...ENGINEER_COLORS[i % ENGINEER_COLORS.length],
    availability: seedAvailability(user.id, true),
  }))
}

export async function fetchCandidates(): Promise<Candidate[]> {
  const res = await fetch(`${DUMMYJSON_BASE}/users?limit=3&skip=5&select=id,firstName,lastName,email,company`)
  if (!res.ok) throw new Error('Failed to fetch candidates')
  const data = await res.json() as { users: DummyUser[] }

  return data.users.map((user, i) => ({
    id: `cand-${user.id}`,
    name: `${user.firstName} ${user.lastName}`,
    role: CANDIDATE_ROLES[i % CANDIDATE_ROLES.length],
    initials: getInitials(user.firstName, user.lastName),
    email: user.email,
    availability: seedAvailability(user.id, false),
    availabilityLabel: CANDIDATE_LABELS[i % CANDIDATE_LABELS.length],
  }))
}
