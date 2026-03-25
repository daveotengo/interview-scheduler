import { CalendarX } from 'lucide-react'
import type { ScheduledInterview, Candidate, Engineer } from '@/types'
import { DAYS_SHORT, DAYS_FULL, DURATION_LABELS } from '@/constants'
import { formatTimeRange } from '@/utils/availability'

interface ScheduledListProps {
  interviews: ScheduledInterview[]
  candidate: Candidate | null
  engineers: Engineer[]
}

export function ScheduledList({ interviews, candidate, engineers }: ScheduledListProps) {
  if (!candidate) return null

  if (interviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
          <CalendarX size={24} className="text-slate-400" />
        </div>
        <p className="text-sm font-500 text-slate-600">No interviews scheduled</p>
        <p className="mt-1 text-xs text-slate-400">
          Switch to the Calendar tab and click a green slot to get started.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {interviews.map((interview) => {
        const eng = engineers.find((e) => e.id === interview.engineerId)
        if (!eng) return null
        const scheduledAt = new Date(interview.scheduledAt)

        return (
          <div
            key={interview.id}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 animate-fade-in"
          >
            {/* Day badge */}
            <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
              <span className="text-[10px] font-500 uppercase tracking-wider text-slate-400">
                {DAYS_SHORT[interview.day]}
              </span>
              <span className="text-lg font-600 leading-none text-slate-900">
                {interview.day + 24}
              </span>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-500 text-slate-900">
                  {candidate.name}
                </p>
                <span className="text-slate-300">×</span>
                <p className="text-sm font-500 text-slate-900">{eng.name}</p>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {DAYS_FULL[interview.day]} · {formatTimeRange(interview.hour, interview.minute, interview.duration)} · {DURATION_LABELS[interview.duration]}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-400">
                Booked {scheduledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            {/* Engineer chip */}
            <div
              className="shrink-0 rounded-lg px-2.5 py-1 text-xs font-500"
              style={{ background: eng.colorLight, color: eng.colorText }}
            >
              {eng.role}
            </div>
          </div>
        )
      })}
    </div>
  )
}
