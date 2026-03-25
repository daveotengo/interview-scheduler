import type { TimeSlot, Duration, DayIndex, Minute } from "@/types";
import { CALENDAR_END_HOUR } from "@/constants";

// ─── Slot key helpers ────────────────────────────────────────────────────────

export function slotKey(day: number, hour: number, minute: number): string {
  return `${day}-${hour}-${minute}`;
}

export function buildSlotSet(slots: TimeSlot[]): Set<string> {
  return new Set(slots.map((s) => slotKey(s.day, s.hour, s.minute)));
}

// ─── Consecutive slot checking ───────────────────────────────────────────────

/**
 * Returns true if, starting at (day, hour, minute), the slotSet contains
 * enough consecutive 30-min slots to cover the given duration.
 */
export function hasConsecutiveSlots(
  slotSet: Set<string>,
  day: number,
  hour: number,
  minute: number,
  duration: Duration,
): boolean {
  const steps = Math.ceil(duration / 30);
  let h = hour;
  let m = minute;

  for (let i = 0; i < steps; i++) {
    if (!slotSet.has(slotKey(day, h, m))) return false;
    m += 30;
    if (m >= 60) {
      m = 0;
      h++;
    }
    if (h >= CALENDAR_END_HOUR) {
      // If we've consumed all steps and just went out of bounds, that's fine
      if (i === steps - 1) return true;
      return false;
    }
  }
  return true;
}

// ─── Overlap computation ─────────────────────────────────────────────────────

/**
 * Returns the list of start slots where both the candidate and engineer
 * are available for the full duration.
 */
export function computeOverlap(
  candidateSlots: TimeSlot[],
  engineerSlots: TimeSlot[],
  duration: Duration,
): TimeSlot[] {
  const candSet = buildSlotSet(candidateSlots);
  const engSet = buildSlotSet(engineerSlots);

  const overlap: TimeSlot[] = [];
  const seen = new Set<string>();

  for (const slot of candidateSlots) {
    const key = slotKey(slot.day, slot.hour, slot.minute);
    if (seen.has(key)) continue;

    if (
      engSet.has(key) &&
      hasConsecutiveSlots(
        candSet,
        slot.day,
        slot.hour,
        slot.minute,
        duration,
      ) &&
      hasConsecutiveSlots(engSet, slot.day, slot.hour, slot.minute, duration)
    ) {
      overlap.push({
        day: slot.day as DayIndex,
        hour: slot.hour,
        minute: slot.minute as Minute,
      });
      seen.add(key);
    }
  }

  return overlap;
}

// ─── Lock checking ───────────────────────────────────────────────────────────

import type { ScheduledInterview } from "@/types";

/**
 * Returns true if a candidate already has an interview booked that
 * covers this slot (considering the interview's duration).
 */
export function isSlotLockedForCandidate(
  scheduledInterviews: ScheduledInterview[],
  candidateId: string,
  day: number,
  hour: number,
  minute: number,
): boolean {
  return scheduledInterviews.some((interview) => {
    if (interview.candidateId !== candidateId) return false;

    // Build the set of slots covered by this interview
    const steps = Math.ceil(interview.duration / 30);
    let h = interview.hour;
    let m = interview.minute;
    for (let i = 0; i < steps; i++) {
      if (h === hour && m === minute && interview.day === day) return true;
      m += 30;
      if (m >= 60) {
        m = 0;
        h++;
      }
    }
    return false;
  });
}

// ─── Time formatting ─────────────────────────────────────────────────────────

export function formatTime(hour: number, minute: number): string {
  const suffix = hour < 12 ? "AM" : "PM";
  const h = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  const m = minute === 0 ? "00" : "30";
  return `${h}:${m} ${suffix}`;
}

export function formatTimeRange(
  hour: number,
  minute: number,
  duration: Duration,
): string {
  const totalMinutes = hour * 60 + minute + duration;
  const endHour = Math.floor(totalMinutes / 60);
  const endMinute = totalMinutes % 60;
  return `${formatTime(hour, minute)} – ${formatTime(endHour, endMinute as Minute)}`;
}

// ─── Generate all 30-min time slots for a day ─────────────────────────────────

export function generateTimeSlots(): Array<{ hour: number; minute: Minute }> {
  const slots: Array<{ hour: number; minute: Minute }> = [];
  for (let h = 9; h < 18; h++) {
    slots.push({ hour: h, minute: 0 });
    slots.push({ hour: h, minute: 30 });
  }
  return slots;
}
