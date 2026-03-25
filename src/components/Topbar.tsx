import { CalendarDays, FlaskConical } from 'lucide-react'
import { WEEK_LABEL } from '@/constants'

interface TopbarProps {
  onRunTests: () => void
}

export function Topbar({ onRunTests }: TopbarProps) {
  return (
    <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-6 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
          <CalendarDays size={16} className="text-white" />
        </div>
        <div>
          <p className="text-sm font-600 leading-none text-slate-900 tracking-tight">Interview Scheduler</p>
          <p className="mt-0.5 text-[11px] leading-none text-slate-400">Recruiter Dashboard</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="font-mono text-[11px] text-slate-400">{WEEK_LABEL}</span>
        <button
          onClick={onRunTests}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-500 text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
        >
          <FlaskConical size={13} />
          Run Tests
        </button>
      </div>
    </header>
  )
}
