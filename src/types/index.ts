// ─── Core domain types ──────────────────────────────────────────────────────

export type DayIndex = 0 | 1 | 2 | 3 | 4; // Mon–Fri
export type Minute = 0 | 30;
export type Duration = 15 | 30 | 60;

export interface TimeSlot {
  day: DayIndex;
  hour: number; // 9–17
  minute: Minute;
}

export interface Engineer {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
  colorLight: string;
  colorText: string;
  avatarBg: string;
  availability: TimeSlot[];
}

export interface Candidate {
  id: string;
  name: string;
  role: string;
  initials: string;
  email: string;
  availability: TimeSlot[];
  availabilityLabel: string;
}

export interface ScheduledInterview {
  id: string;
  candidateId: string;
  engineerId: string;
  day: DayIndex;
  hour: number;
  minute: Minute;
  duration: Duration;
  scheduledAt: string; // ISO timestamp
}

// ─── API / Fetch types ───────────────────────────────────────────────────────

export interface DummyUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  company: { title: string };
}

// ─── UI State types ──────────────────────────────────────────────────────────

export type FilterEngineerId = 'all' | string;

export interface PendingSlot {
  day: DayIndex;
  hour: number;
  minute: Minute;
  availableEngineers: Engineer[];
}

export interface ConfirmationToast {
  id: string;
  candidate: string;
  engineer: string;
  day: string;
  time: string;
  duration: Duration;
}

export type ActiveTab = 'calendar' | 'scheduled' | 'tests';
