import {
  computeOverlap,
  hasConsecutiveSlots,
  buildSlotSet,
  isSlotLockedForCandidate,
  formatTime,
  formatTimeRange,
  slotKey,
} from '@/utils/availability'
import type { ScheduledInterview } from '@/types'

export interface TestResult {
  name: string
  passed: boolean
  error?: string
}

function assert(condition: boolean, msg?: string): void {
  if (!condition) throw new Error(msg ?? 'Assertion failed')
}

function assertEqual<T>(a: T, b: T, msg?: string): void {
  if (JSON.stringify(a) !== JSON.stringify(b))
    throw new Error(msg ?? `Expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`)
}

function test(name: string, fn: () => void): TestResult {
  try {
    fn()
    return { name, passed: true }
  } catch (e) {
    return { name, passed: false, error: e instanceof Error ? e.message : String(e) }
  }
}

export function runAllTests(): TestResult[] {
  return [
    // ── 1. computeOverlap: basic intersection ─────────────────────────────────
    test('computeOverlap — returns only mutually available slots', () => {
      const cand = [
        { day: 1, hour: 14, minute: 0 },
        { day: 1, hour: 14, minute: 30 },
        { day: 2, hour: 10, minute: 0 },
        { day: 2, hour: 10, minute: 30 },
      ] as const
      const eng = [
        { day: 1, hour: 14, minute: 0 },
        { day: 1, hour: 14, minute: 30 },
        { day: 3, hour: 10, minute: 0 },
      ] as const

      const overlap = computeOverlap([...cand], [...eng], 30)
      assert(overlap.length === 1, `Expected 1 overlap, got ${overlap.length}`)
      assert(overlap[0].day === 1 && overlap[0].hour === 14 && overlap[0].minute === 0, 'Wrong slot returned')
    }),

    // ── 2. computeOverlap: empty result when no shared slots ──────────────────
    test('computeOverlap — returns empty array when schedules do not intersect', () => {
      const cand = [{ day: 0, hour: 9, minute: 0 }, { day: 0, hour: 9, minute: 30 }] as const
      const eng = [{ day: 4, hour: 17, minute: 0 }, { day: 4, hour: 17, minute: 30 }] as const
      const overlap = computeOverlap([...cand], [...eng], 30)
      assertEqual(overlap.length, 0, 'Expected no overlap when schedules differ')
    }),

    // ── 3. computeOverlap: 60-min requires 2 consecutive 30-min blocks ────────
    test('computeOverlap — 60-min slot requires both parties to have 2 consecutive slots', () => {
      const shared = [
        { day: 1, hour: 14, minute: 0 },
        { day: 1, hour: 14, minute: 30 },
      ] as const

      // Candidate has only 1 slot — can't fit 60 min
      const overlapShort = computeOverlap(
        [{ day: 1, hour: 14, minute: 0 }],
        [...shared],
        60,
      )
      assertEqual(overlapShort.length, 0, '60-min should not fit in a single 30-min slot')

      // Both have 2 consecutive slots — should work
      const overlapFull = computeOverlap([...shared], [...shared], 60)
      assert(overlapFull.length >= 1, '60-min should work when both have 2 consecutive slots')
    }),

    // ── 4. hasConsecutiveSlots: boundary checks ───────────────────────────────
    test('hasConsecutiveSlots — correctly verifies multi-slot span', () => {
      const slots = [
        { day: 0 as const, hour: 9, minute: 0 as const },
        { day: 0 as const, hour: 9, minute: 30 as const },
        { day: 0 as const, hour: 10, minute: 0 as const },
      ]
      const set = buildSlotSet(slots)

      assert(hasConsecutiveSlots(set, 0, 9, 0, 30), '30 min should fit at 9:00 with 2 slots')
      assert(hasConsecutiveSlots(set, 0, 9, 0, 60), '60 min should fit at 9:00 with 3 slots')
      assert(!hasConsecutiveSlots(set, 0, 10, 0, 60), '60 min should NOT fit at 10:00 (only 1 slot remains)')
    }),

    // ── 5. hasConsecutiveSlots: hour rollover (e.g. 9:30 + 30min → 10:00) ────
    test('hasConsecutiveSlots — correctly handles hour boundary rollover', () => {
      const slots = [
        { day: 0 as const, hour: 9, minute: 30 as const },
        { day: 0 as const, hour: 10, minute: 0 as const },
      ]
      const set = buildSlotSet(slots)
      assert(hasConsecutiveSlots(set, 0, 9, 30, 30), '30-min starting 9:30 should span across to 10:00')
    }),

    // ── 6. isSlotLockedForCandidate: correctly locks booked slots ─────────────
    test('isSlotLockedForCandidate — detects locked slots for correct candidate only', () => {
      const interviews: ScheduledInterview[] = [
        { id: '1', candidateId: 'c1', engineerId: 'e1', day: 1, hour: 14, minute: 0, duration: 30, scheduledAt: '' },
      ]
      assert(isSlotLockedForCandidate(interviews, 'c1', 1, 14, 0), 'Slot should be locked for c1')
      assert(!isSlotLockedForCandidate(interviews, 'c1', 1, 15, 0), 'Different hour should not be locked')
      assert(!isSlotLockedForCandidate(interviews, 'c2', 1, 14, 0), 'Different candidate should not be locked')
    }),

    // ── 7. isSlotLockedForCandidate: 60-min interview locks adjacent slots ────
    test('isSlotLockedForCandidate — 60-min interview locks both constituent 30-min slots', () => {
      const interviews: ScheduledInterview[] = [
        { id: '1', candidateId: 'c1', engineerId: 'e1', day: 2, hour: 10, minute: 0, duration: 60, scheduledAt: '' },
      ]
      assert(isSlotLockedForCandidate(interviews, 'c1', 2, 10, 0), '10:00 should be locked')
      assert(isSlotLockedForCandidate(interviews, 'c1', 2, 10, 30), '10:30 should also be locked by 60-min interview')
      assert(!isSlotLockedForCandidate(interviews, 'c1', 2, 11, 0), '11:00 should not be locked')
    }),

    // ── 8. formatTime: correct AM/PM formatting ───────────────────────────────
    test('formatTime — correctly formats 12-hour clock with AM/PM', () => {
      assertEqual(formatTime(9, 0), '9:00 AM', '9:00 AM')
      assertEqual(formatTime(12, 0), '12:00 PM', 'Noon should be 12:00 PM')
      assertEqual(formatTime(13, 30), '1:30 PM', '13:30 → 1:30 PM')
      assertEqual(formatTime(17, 30), '5:30 PM', '17:30 → 5:30 PM')
      assertEqual(formatTime(11, 0), '11:00 AM', '11:00 AM')
    }),

    // ── 9. formatTimeRange: correct end-time calculation ─────────────────────
    test('formatTimeRange — correctly computes end time across hour boundary', () => {
      assertEqual(formatTimeRange(9, 30, 30), '9:30 AM – 10:00 AM', '9:30 + 30min')
      assertEqual(formatTimeRange(11, 30, 60), '11:30 AM – 12:30 PM', '11:30 + 60min crosses noon')
      assertEqual(formatTimeRange(14, 0, 15), '2:00 PM – 2:15 PM', '14:00 + 15min')
    }),

    // ── 10. buildSlotSet: produces correct key format ─────────────────────────
    test('buildSlotSet — produces correctly formatted slot keys', () => {
      const slots = [
        { day: 2 as const, hour: 11, minute: 30 as const },
        { day: 0 as const, hour: 9, minute: 0 as const },
      ]
      const set = buildSlotSet(slots)
      assert(set.has('2-11-30'), 'Should contain key 2-11-30')
      assert(set.has('0-9-0'), 'Should contain key 0-9-0')
      assert(!set.has('2-11-0'), 'Should not contain 2-11-0')
      assertEqual(set.size, 2, 'Should have exactly 2 keys')
    }),

    // ── 11. computeOverlap: no duplicate slots in result ─────────────────────
    test('computeOverlap — result contains no duplicate slots', () => {
      const slots = [
        { day: 0 as const, hour: 10, minute: 0 as const },
        { day: 0 as const, hour: 10, minute: 30 as const },
        { day: 0 as const, hour: 11, minute: 0 as const },
      ]
      const overlap = computeOverlap(slots, slots, 30)
      const keys = overlap.map((s) => slotKey(s.day, s.hour, s.minute))
      const unique = new Set(keys)
      assertEqual(keys.length, unique.size, 'Overlap result should have no duplicate slots')
    }),

    // ── 12. computeOverlap: 15-min duration uses single slot ─────────────────
    test('computeOverlap — 15-min duration works with a single available slot', () => {
      const singleSlot = [{ day: 3 as const, hour: 15, minute: 0 as const }]
      const overlap = computeOverlap(singleSlot, singleSlot, 15)
      assert(overlap.length === 1, '15-min overlap should return 1 slot when both parties share it')
    }),
  ]
}
