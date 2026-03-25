import { useState, useMemo, useCallback } from 'react'
import type {
  Engineer,
  Candidate,
  ScheduledInterview,
  PendingSlot,
  ConfirmationToast,
  Duration,
  DayIndex,
  Minute,
  ActiveTab,
} from '@/types'
import {
  computeOverlap,
  isSlotLockedForCandidate,
  formatTimeRange,
  slotKey,
  buildSlotSet,
} from '@/utils/availability'

export function useScheduler(engineers: Engineer[], candidates: Candidate[]) {
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>('')
  const [filterEngineerId, setFilterEngineerId] = useState<string>('all')
  const [duration, setDuration] = useState<Duration>(30)
  const [scheduledInterviews, setScheduledInterviews] = useState<ScheduledInterview[]>([])
  const [pendingSlot, setPendingSlot] = useState<PendingSlot | null>(null)
  const [toasts, setToasts] = useState<ConfirmationToast[]>([])
  const [activeTab, setActiveTab] = useState<ActiveTab>('calendar')

  // Auto-select first candidate when data loads
  const selectedCandidate = useMemo(() => {
    if (!selectedCandidateId && candidates.length > 0) return candidates[0]
    return candidates.find((c) => c.id === selectedCandidateId) ?? candidates[0] ?? null
  }, [selectedCandidateId, candidates])

  const visibleEngineers = useMemo(
    () => (filterEngineerId === 'all' ? engineers : engineers.filter((e) => e.id === filterEngineerId)),
    [engineers, filterEngineerId],
  )

  // Per-engineer overlap slots for the current candidate + duration
  const engineerOverlapMap = useMemo(() => {
    if (!selectedCandidate) return {} as Record<string, ReturnType<typeof computeOverlap>>
    const map: Record<string, ReturnType<typeof computeOverlap>> = {}
    for (const eng of visibleEngineers) {
      map[eng.id] = computeOverlap(selectedCandidate.availability, eng.availability, duration)
    }
    return map
  }, [selectedCandidate, visibleEngineers, duration])

  // Union of all overlap keys (for fast lookup)
  const allOverlapKeys = useMemo(() => {
    const keys = new Set<string>()
    for (const slots of Object.values(engineerOverlapMap)) {
      for (const s of slots) keys.add(slotKey(s.day, s.hour, s.minute))
    }
    return keys
  }, [engineerOverlapMap])

  // Candidate availability set
  const candidateSlotSet = useMemo(
    () => (selectedCandidate ? buildSlotSet(selectedCandidate.availability) : new Set<string>()),
    [selectedCandidate],
  )

  // Engineers available at a particular overlap slot
  const getEngineersForSlot = useCallback(
    (day: number, hour: number, minute: number): Engineer[] => {
      return visibleEngineers.filter((eng) =>
        (engineerOverlapMap[eng.id] ?? []).some(
          (s) => s.day === day && s.hour === hour && s.minute === minute,
        ),
      )
    },
    [visibleEngineers, engineerOverlapMap],
  )

  // Engineer slot sets for quick lookup
  const engineerSlotSets = useMemo(() => {
    const map: Record<string, Set<string>> = {}
    for (const eng of engineers) {
      map[eng.id] = buildSlotSet(eng.availability)
    }
    return map
  }, [engineers])

  const handleSlotClick = useCallback(
    (day: DayIndex, hour: number, minute: Minute) => {
      if (!selectedCandidate) return
      const key = slotKey(day, hour, minute)
      if (!allOverlapKeys.has(key)) return
      if (isSlotLockedForCandidate(scheduledInterviews, selectedCandidate.id, day, hour, minute)) return

      const availableEngineers = getEngineersForSlot(day, hour, minute)
      if (!availableEngineers.length) return

      setPendingSlot({ day, hour, minute, availableEngineers })
    },
    [selectedCandidate, allOverlapKeys, scheduledInterviews, getEngineersForSlot],
  )

  const dismissPending = useCallback(() => setPendingSlot(null), [])

  const confirmInterview = useCallback(
    (engineerId: string) => {
      if (!pendingSlot || !selectedCandidate) return
      const eng = engineers.find((e) => e.id === engineerId)
      if (!eng) return

      const newInterview: ScheduledInterview = {
        id: crypto.randomUUID(),
        candidateId: selectedCandidate.id,
        engineerId,
        day: pendingSlot.day,
        hour: pendingSlot.hour,
        minute: pendingSlot.minute,
        duration,
        scheduledAt: new Date().toISOString(),
      }

      setScheduledInterviews((prev) => [...prev, newInterview])

      const toast: ConfirmationToast = {
        id: crypto.randomUUID(),
        candidate: selectedCandidate.name,
        engineer: eng.name,
        day: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'][pendingSlot.day],
        time: formatTimeRange(pendingSlot.hour, pendingSlot.minute, duration),
        duration,
      }
      setToasts((prev) => [...prev, toast])
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== toast.id)), 6000)

      setPendingSlot(null)
    },
    [pendingSlot, selectedCandidate, engineers, duration],
  )

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const scheduledForCandidate = useMemo(
    () => scheduledInterviews.filter((i) => i.candidateId === selectedCandidate?.id),
    [scheduledInterviews, selectedCandidate],
  )

  const totalOverlapCount = useMemo(
    () => Object.values(engineerOverlapMap).reduce((sum, slots) => sum + slots.length, 0),
    [engineerOverlapMap],
  )

  return {
    // State
    selectedCandidate,
    setSelectedCandidateId,
    filterEngineerId,
    setFilterEngineerId,
    duration,
    setDuration,
    activeTab,
    setActiveTab,
    // Derived
    visibleEngineers,
    engineerOverlapMap,
    allOverlapKeys,
    candidateSlotSet,
    engineerSlotSets,
    scheduledForCandidate,
    scheduledInterviews,
    totalOverlapCount,
    // Pending
    pendingSlot,
    handleSlotClick,
    dismissPending,
    confirmInterview,
    // Toasts
    toasts,
    dismissToast,
  }
}
