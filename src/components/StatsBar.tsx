import type { Duration } from '@/types'
import { DURATION_LABELS } from '@/constants'

interface StatsBarProps {
  candidateSlots: number
  overlapCount: number
  scheduledCount: number
  duration: Duration
}

export function StatsBar({ candidateSlots, overlapCount, scheduledCount, duration }: StatsBarProps) {
  return (
    <div className="grid grid-cols-4 gap-3 mb-5">
      <StatCard value={candidateSlots} label="Candidate slots" accent="text-slate-900" />
      <StatCard value={overlapCount} label="Open overlaps" accent="text-emerald-600" highlight />
      <StatCard value={scheduledCount} label="Booked" accent="text-brand-600" />
      <StatCard value={DURATION_LABELS[duration]} label="Duration" accent="text-slate-900" mono />
    </div>
  )
}

function StatCard({
  value, label, accent, highlight, mono,
}: {
  value: number | string
  label: string
  accent: string
  highlight?: boolean
  mono?: boolean
}) {
  return (
    <div className={`rounded-xl border p-3.5 ${highlight ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-white'} shadow-sm`}>
      <p className={`text-xl font-600 leading-none tracking-tight ${accent} ${mono ? 'font-mono text-base' : ''}`}>
        {value}
      </p>
      <p className="mt-1 text-[11px] text-slate-400">{label}</p>
    </div>
  )
}
