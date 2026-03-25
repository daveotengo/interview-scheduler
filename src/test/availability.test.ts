import { describe, it, expect } from "vitest";
import {
  computeOverlap,
  hasConsecutiveSlots,
  buildSlotSet,
  isSlotLockedForCandidate,
  formatTime,
  formatTimeRange,
  slotKey,
} from "@/utils/availability";
import type { ScheduledInterview, TimeSlot } from "@/types";

// ─── Test fixtures ────────────────────────────────────────────────────────────

const makeSlot = (
  day: 0 | 1 | 2 | 3 | 4,
  hour: number,
  minute: 0 | 30,
): TimeSlot => ({ day, hour, minute });

describe("slotKey", () => {
  it("produces a unique string key for each slot", () => {
    expect(slotKey(0, 9, 0)).toBe("0-9-0");
    expect(slotKey(4, 17, 30)).toBe("4-17-30");
    expect(slotKey(2, 11, 0)).toBe("2-11-0");
  });

  it("distinguishes between minute=0 and minute=30", () => {
    expect(slotKey(1, 10, 0)).not.toBe(slotKey(1, 10, 30));
  });
});

describe("buildSlotSet", () => {
  it("creates a set with correctly formatted keys", () => {
    const slots: TimeSlot[] = [makeSlot(2, 11, 30), makeSlot(0, 9, 0)];
    const set = buildSlotSet(slots);
    expect(set.has("2-11-30")).toBe(true);
    expect(set.has("0-9-0")).toBe(true);
    expect(set.size).toBe(2);
  });

  it("deduplicates identical slots", () => {
    const slots: TimeSlot[] = [makeSlot(0, 9, 0), makeSlot(0, 9, 0)];
    const set = buildSlotSet(slots);
    expect(set.size).toBe(1);
  });
});

describe("isSlotLockedForCandidate", () => {
  const baseInterview: ScheduledInterview = {
    id: "1",
    candidateId: "c1",
    engineerId: "e1",
    day: 1,
    hour: 14,
    minute: 0,
    duration: 30,
    scheduledAt: "",
  };

  it("marks the booked slot as locked for the correct candidate", () => {
    expect(isSlotLockedForCandidate([baseInterview], "c1", 1, 14, 0)).toBe(
      true,
    );
  });

  it("does not lock a different time slot", () => {
    expect(isSlotLockedForCandidate([baseInterview], "c1", 1, 15, 0)).toBe(
      false,
    );
  });

  it("does not lock the slot for a different candidate", () => {
    expect(isSlotLockedForCandidate([baseInterview], "c2", 1, 14, 0)).toBe(
      false,
    );
  });

  it("locks both 30-min slots covered by a 60-min interview", () => {
    const sixty: ScheduledInterview = {
      ...baseInterview,
      hour: 10,
      minute: 0,
      duration: 60,
      day: 2,
    };
    expect(isSlotLockedForCandidate([sixty], "c1", 2, 10, 0)).toBe(true);
    expect(isSlotLockedForCandidate([sixty], "c1", 2, 10, 30)).toBe(true);
    expect(isSlotLockedForCandidate([sixty], "c1", 2, 11, 0)).toBe(false);
  });

  it("returns false for empty interview list", () => {
    expect(isSlotLockedForCandidate([], "c1", 1, 14, 0)).toBe(false);
  });
});

describe("formatTime", () => {
  it("formats morning hours correctly", () => {
    expect(formatTime(9, 0)).toBe("9:00 AM");
    expect(formatTime(11, 30)).toBe("11:30 AM");
  });

  it("formats noon correctly", () => {
    expect(formatTime(12, 0)).toBe("12:00 PM");
  });

  it("formats afternoon hours as 12-hour clock", () => {
    expect(formatTime(13, 0)).toBe("1:00 PM");
    expect(formatTime(17, 30)).toBe("5:30 PM");
  });
});
