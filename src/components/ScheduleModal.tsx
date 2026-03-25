import { X, Calendar, Clock, User, Users } from 'lucide-react'
import type { PendingSlot, Candidate, Duration } from '@/types'
import { DAYS_FULL, DURATION_LABELS } from '@/constants'
import { formatTimeRange } from '@/utils/availability'
import clsx from 'clsx'

interface ScheduleModalProps {
  pendingSlot: PendingSlot
  candidate: Candidate
  duration: Duration
  onConfirm: (engineerId: string) => void
  onDismiss: () => void
}

export function ScheduleModal({ pendingSlot, candidate, duration, onConfirm, onDismiss }: ScheduleModalProps) {
  const { day, hour, minute, availableEngineers } = pendingSlot
  const hasSingle = availableEngineers.length === 1

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-fade-in"
      onClick={onDismiss}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-slide-up mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onDismiss}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="mb-5">
          <h2 className="text-base font-600 text-slate-900">Schedule Interview</h2>
          <p className="mt-0.5 text-sm text-slate-500">Review and confirm the interview details below.</p>
        </div>

        {/* Details card */}
        <div className="mb-5 rounded-xl border border-slate-100 bg-slate-50 divide-y divide-slate-100">
          <DetailRow icon={<User size={14} className="text-slate-400" />} label="Candidate">
            <div>
              <p className="text-sm font-500 text-slate-900">{candidate.name}</p>
              <p className="text-xs text-slate-500">{candidate.role}</p>
            </div>
          </DetailRow>

          <DetailRow icon={<Calendar size={14} className="text-slate-400" />} label="Day">
            <p className="text-sm font-500 text-slate-900">{DAYS_FULL[day]}</p>
          </DetailRow>

          <DetailRow icon={<Clock size={14} className="text-slate-400" />} label="Time">
            <div>
              <p className="text-sm font-500 text-slate-900">{formatTimeRange(hour, minute, duration)}</p>
              <p className="text-xs text-slate-500">{DURATION_LABELS[duration]}</p>
            </div>
          </DetailRow>

          <DetailRow icon={<Users size={14} className="text-slate-400" />} label="Engineers">
            <div className="flex flex-wrap gap-1.5">
              {availableEngineers.map((eng) => (
                <span
                  key={eng.id}
                  className="rounded-md px-2 py-0.5 text-xs font-500"
                  style={{ background: eng.colorLight, color: eng.colorText }}
                >
                  {eng.name}
                </span>
              ))}
            </div>
          </DetailRow>
        </div>

        {/* Action area */}
        {hasSingle ? (
          <div className="flex gap-2 justify-end">
            <button
              onClick={onDismiss}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-500 text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={() => onConfirm(availableEngineers[0].id)}
              className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-500 text-white transition hover:bg-brand-700"
            >
              Confirm Interview
            </button>
          </div>
        ) : (
          <>
            <p className="mb-3 text-xs font-500 text-slate-500 uppercase tracking-wide">Select interviewer</p>
            <div className="flex flex-col gap-2 mb-4">
              {availableEngineers.map((eng) => (
                <button
                  key={eng.id}
                  onClick={() => onConfirm(eng.id)}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition hover:border-brand-300 hover:bg-brand-50"
                >
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-600"
                    style={{ background: eng.colorLight, color: eng.colorText }}
                  >
                    {eng.initials}
                  </div>
                  <div>
                    <p className="text-sm font-500 text-slate-900">{eng.name}</p>
                    <p className="text-xs text-slate-500">{eng.role}</p>
                  </div>
                  <div className="ml-auto">
                    <div className="h-4 w-4 rounded-full border-2 border-slate-300" />
                  </div>
                </button>
              ))}
            </div>
            <button
              onClick={onDismiss}
              className="w-full rounded-lg border border-slate-200 py-2 text-sm text-slate-500 hover:bg-slate-50"
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function DetailRow({
  icon, label, children,
}: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 p-3">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="mb-0.5 text-[10px] font-500 uppercase tracking-wider text-slate-400">{label}</p>
        {children}
      </div>
    </div>
  )
}
