import clsx from 'clsx'
import type { Engineer, Candidate, ScheduledInterview, Duration, DayIndex, Minute } from '@/types'
import { DAYS_SHORT } from '@/constants'
import { slotKey, isSlotLockedForCandidate, formatTime, generateTimeSlots } from '@/utils/availability'

interface CalendarGridProps {
  candidate: Candidate | null
  visibleEngineers: Engineer[]
  allOverlapKeys: Set<string>
  candidateSlotSet: Set<string>
  engineerSlotSets: Record<string, Set<string>>
  scheduledInterviews: ScheduledInterview[]
  duration: Duration
  onSlotClick: (day: DayIndex, hour: number, minute: Minute) => void
}

export function CalendarGrid({
  candidate,
  visibleEngineers,
  allOverlapKeys,
  candidateSlotSet,
  engineerSlotSets,
  scheduledInterviews,
  onSlotClick,
}: CalendarGridProps) {
  const timeSlots = generateTimeSlots()

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="grid border-b border-slate-200 bg-slate-50" style={{ gridTemplateColumns: '64px repeat(5, 1fr)' }}>
        <div className="border-r border-slate-200 p-2" />
        {DAYS_SHORT.map((day) => (
          <div key={day} className="border-r border-slate-200 py-2.5 text-center last:border-r-0">
            <span className="text-xs font-500 text-slate-500 tracking-wide">{day}</span>
          </div>
        ))}
      </div>

      {/* Slots */}
      <div className="grid" style={{ gridTemplateColumns: '64px repeat(5, 1fr)' }}>
        {timeSlots.map(({ hour, minute }) => (
          <>
            {/* Time label */}
            <div
              key={`time-${hour}-${minute}`}
              className="flex h-8 items-center justify-end border-b border-r border-slate-100 bg-slate-50 pr-2.5"
            >
              {minute === 0 && (
                <span className="font-mono text-[10px] text-slate-400">{formatTime(hour, 0)}</span>
              )}
            </div>

            {/* Day cells */}
            {([0, 1, 2, 3, 4] as DayIndex[]).map((dayIdx) => {
              const key = slotKey(dayIdx, hour, minute)
              const isOverlap = allOverlapKeys.has(key)
              const isLocked = candidate ? isSlotLockedForCandidate(scheduledInterviews, candidate.id, dayIdx, hour, minute) : false
              const isCandAvail = candidateSlotSet.has(key)
              const engAvailHere = visibleEngineers.filter((e) => engineerSlotSets[e.id]?.has(key))
              const isHourBoundary = minute === 0

              return (
                <div
                  key={`slot-${dayIdx}-${hour}-${minute}`}
                  onClick={() => !isLocked && isOverlap && onSlotClick(dayIdx, hour, minute as Minute)}
                  className={clsx(
                    'relative h-8 border-b border-r border-slate-100 last:border-r-0 transition-all duration-100',
                    isHourBoundary && 'border-t border-t-slate-200',
                    isLocked && 'cursor-not-allowed bg-red-50',
                    !isLocked && isOverlap && 'cursor-pointer bg-emerald-50 hover:bg-emerald-100 hover:scale-[1.02] hover:z-10',
                    !isLocked && !isOverlap && isCandAvail && 'bg-blue-50/40',
                    !isLocked && !isOverlap && !isCandAvail && engAvailHere.length > 0 && 'bg-slate-50',
                  )}
                >
                  {/* Engineer color bars */}
                  {engAvailHere.map((eng, i) => (
                    <div
                      key={eng.id}
                      className="absolute bottom-0 top-0 w-1 opacity-60"
                      style={{ background: eng.color, left: i * 5 }}
                    />
                  ))}

                  {/* Overlap indicator dots */}
                  {isOverlap && !isLocked && (
                    <div className="absolute bottom-1 right-1.5 flex gap-0.5">
                      {visibleEngineers
                        .filter((e) => engineerSlotSets[e.id]?.has(key) && candidateSlotSet.has(key))
                        .map((eng) => (
                          <div
                            key={eng.id}
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ background: eng.color }}
                          />
                        ))}
                    </div>
                  )}

                  {/* Locked indicator */}
                  {isLocked && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-1.5 w-1.5 rounded-full bg-red-400" />
                    </div>
                  )}
                </div>
              )
            })}
          </>
        ))}
      </div>
    </div>
  )
}
