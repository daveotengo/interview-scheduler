import { describe, it, expect } from 'vitest'
import {
  computeOverlap,
  hasConsecutiveSlots,
  buildSlotSet,
  isSlotLockedForCandidate,
  formatTime,
  formatTimeRange,
  slotKey,
} from '@/utils/availability'
import type { ScheduledInterview, TimeSlot } from '@/types'

// ─── Test fixtures ────────────────────────────────────────────────────────────

const makeSlot = (day: 0|1|2|3|4, hour: number, minute: 0|30): TimeSlot => ({ day, hour, minute })

describe('slotKey', () => {
  it('produces a unique string key for each slot', () => {
    expect(slotKey(0, 9, 0)).toBe('0-9-0')
    expect(slotKey(4, 17, 30)).toBe('4-17-30')
    expect(slotKey(2, 11, 0)).toBe('2-11-0')
  })

  it('distinguishes between minute=0 and minute=30', () => {
    expect(slotKey(1, 10, 0)).not.toBe(slotKey(1, 10, 30))
  })
})

describe('buildSlotSet', () => {
  it('creates a set with correctly formatted keys', () => {
    const slots: TimeSlot[] = [makeSlot(2, 11, 30), makeSlot(0, 9, 0)]
    const set = buildSlotSet(slots)
    expect(set.has('2-11-30')).toBe(true)
    expect(set.has('0-9-0')).toBe(true)
    expect(set.size).toBe(2)
  })

  it('deduplicates identical slots', () => {
    const slots: TimeSlot[] = [makeSlot(0, 9, 0), makeSlot(0, 9, 0)]
    const set = buildSlotSet(slots)
    expect(set.size).toBe(1)
  })
})

describe('hasConsecutiveSlots', () => {
  it('returns true when enough consecutive slots exist', () => {
    const slots: TimeSlot[] = [makeSlot(0, 9, 0), makeSlot(0, 9, 30), makeSlot(0, 10, 0)]
    const set = buildSlotSet(slots)
    expect(hasConsecutiveSlots(set, 0, 9, 0, 30)).toBe(true)
    expect(hasConsecutiveSlots(set, 0, 9, 0, 60)).toBe(true)
  })

  it('returns false when there are insufficient consecutive slots', () => {
    const slots: TimeSlot[] = [makeSlot(0, 9, 0), makeSlot(0, 9, 30)]
    const set = buildSlotSet(slots)
    expect(hasConsecutiveSlots(set, 0, 9, 0, 60)).toBe(false)
  })

  it('handles hour boundary rollover correctly (9:30 + 30min = 10:00)', () => {
    const slots: TimeSlot[] = [makeSlot(0, 9, 30), makeSlot(0, 10, 0)]
    const set = buildSlotSet(slots)
    expect(hasConsecutiveSlots(set, 0, 9, 30, 30)).toBe(true)
  })

  it('returns false when slot is missing from a gap', () => {
    // 9:00 and 10:00 present, but NOT 9:30 — so a 60-min block starting at 9:00 should fail
    const slots: TimeSlot[] = [makeSlot(0, 9, 0), makeSlot(0, 10, 0)]
    const set = buildSlotSet(slots)
    expect(hasConsecutiveSlots(set, 0, 9, 0, 60)).toBe(false)
  })

  it('supports 15-min duration (single slot is sufficient)', () => {
    const slots: TimeSlot[] = [makeSlot(1, 14, 0)]
    const set = buildSlotSet(slots)
    expect(hasConsecutiveSlots(set, 1, 14, 0, 15)).toBe(true)
  })
})

describe('computeOverlap', () => {
  it('returns only slots present in both candidate and engineer', () => {
    const cand: TimeSlot[] = [makeSlot(1, 14, 0), makeSlot(1, 14, 30), makeSlot(2, 10, 0), makeSlot(2, 10, 30)]
    const eng: TimeSlot[] = [makeSlot(1, 14, 0), makeSlot(1, 14, 30), makeSlot(3, 10, 0)]

    const overlap = computeOverlap(cand, eng, 30)
    expect(overlap).toHaveLength(1)
    expect(overlap[0]).toMatchObject({ day: 1, hour: 14, minute: 0 })
  })

  it('returns empty array when schedules do not intersect', () => {
    const cand: TimeSlot[] = [makeSlot(0, 9, 0), makeSlot(0, 9, 30)]
    const eng: TimeSlot[] = [makeSlot(4, 17, 0), makeSlot(4, 17, 30)]
    expect(computeOverlap(cand, eng, 30)).toHaveLength(0)
  })

  it('requires both parties to have consecutive slots for 60-min duration', () => {
    const shared: TimeSlot[] = [makeSlot(1, 14, 0), makeSlot(1, 14, 30)]

    // Only one slot on candidate side — no 60-min fit
    expect(computeOverlap([makeSlot(1, 14, 0)], shared, 60)).toHaveLength(0)

    // Both have 2 consecutive slots — should work
    expect(computeOverlap(shared, shared, 60).length).toBeGreaterThanOrEqual(1)
  })

  it('returns no duplicate overlap slots', () => {
    const slots: TimeSlot[] = [makeSlot(0, 10, 0), makeSlot(0, 10, 30), makeSlot(0, 11, 0)]
    const overlap = computeOverlap(slots, slots, 30)
    const keys = overlap.map((s) => slotKey(s.day, s.hour, s.minute))
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('handles 15-min duration with single slot', () => {
    const single: TimeSlot[] = [makeSlot(3, 15, 0)]
    expect(computeOverlap(single, single, 15)).toHaveLength(1)
  })

  it('returns multiple valid overlap slots', () => {
    const slots: TimeSlot[] = [
      makeSlot(0, 10, 0),
      makeSlot(0, 10, 30),
      makeSlot(0, 11, 0),
    ]
    const overlap = computeOverlap(slots, slots, 30)
    expect(overlap.length).toBe(3)
  })
})

describe('isSlotLockedForCandidate', () => {
  const baseInterview: ScheduledInterview = {
    id: '1',
    candidateId: 'c1',
    engineerId: 'e1',
    day: 1,
    hour: 14,
    minute: 0,
    duration: 30,
    scheduledAt: '',
  }

  it('marks the booked slot as locked for the correct candidate', () => {
    expect(isSlotLockedForCandidate([baseInterview], 'c1', 1, 14, 0)).toBe(true)
  })

  it('does not lock a different time slot', () => {
    expect(isSlotLockedForCandidate([baseInterview], 'c1', 1, 15, 0)).toBe(false)
  })

  it('does not lock the slot for a different candidate', () => {
    expect(isSlotLockedForCandidate([baseInterview], 'c2', 1, 14, 0)).toBe(false)
  })

  it('locks both 30-min slots covered by a 60-min interview', () => {
    const sixty: ScheduledInterview = { ...baseInterview, hour: 10, minute: 0, duration: 60, day: 2 }
    expect(isSlotLockedForCandidate([sixty], 'c1', 2, 10, 0)).toBe(true)
    expect(isSlotLockedForCandidate([sixty], 'c1', 2, 10, 30)).toBe(true)
    expect(isSlotLockedForCandidate([sixty], 'c1', 2, 11, 0)).toBe(false)
  })

  it('returns false for empty interview list', () => {
    expect(isSlotLockedForCandidate([], 'c1', 1, 14, 0)).toBe(false)
  })
})

describe('formatTime', () => {
  it('formats morning hours correctly', () => {
    expect(formatTime(9, 0)).toBe('9:00 AM')
    expect(formatTime(11, 30)).toBe('11:30 AM')
  })

  it('formats noon correctly', () => {
    expect(formatTime(12, 0)).toBe('12:00 PM')
  })

  it('formats afternoon hours as 12-hour clock', () => {
    expect(formatTime(13, 0)).toBe('1:00 PM')
    expect(formatTime(17, 30)).toBe('5:30 PM')
  })
})

describe('formatTimeRange', () => {
  it('computes correct end time within the same hour', () => {
    expect(formatTimeRange(9, 0, 30)).toBe('9:00 AM – 9:30 AM')
  })

  it('correctly handles crossing the hour boundary', () => {
    expect(formatTimeRange(9, 30, 30)).toBe('9:30 AM – 10:00 AM')
  })

  it('correctly handles crossing noon', () => {
    expect(formatTimeRange(11, 30, 60)).toBe('11:30 AM – 12:30 PM')
  })

  it('handles 15-min duration', () => {
    expect(formatTimeRange(14, 0, 15)).toBe('2:00 PM – 2:15 PM')
  })
})
