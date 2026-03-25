import { Clock, User } from 'lucide-react'
import type { Candidate, Engineer, Duration } from '@/types'
import { DURATIONS, DURATION_LABELS } from '@/constants'
import clsx from 'clsx'

interface SidebarProps {
  candidates: Candidate[]
  engineers: Engineer[]
  selectedCandidateId: string
  onCandidateChange: (id: string) => void
  filterEngineerId: string
  onFilterChange: (id: string) => void
  duration: Duration
  onDurationChange: (d: Duration) => void
  selectedCandidate: Candidate | null
}

export function Sidebar({
  candidates,
  engineers,
  selectedCandidateId,
  onCandidateChange,
  filterEngineerId,
  onFilterChange,
  duration,
  onDurationChange,
  selectedCandidate,
}: SidebarProps) {
  return (
    <aside className="flex w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-slate-200 bg-white px-4 py-5 scrollbar-thin">

      {/* Candidate Selector */}
      <section>
        <Label>Candidate</Label>
        <div className="relative mb-3">
          <select
            value={selectedCandidateId || selectedCandidate?.id || ''}
            onChange={(e) => onCandidateChange(e.target.value)}
            className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm font-400 text-slate-800 outline-none transition hover:border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          >
            {candidates.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">▼</span>
        </div>

        {selectedCandidate && (
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <div className="flex items-start gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-600 text-amber-800">
                {selectedCandidate.initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-500 text-slate-900">{selectedCandidate.name}</p>
                <p className="truncate text-[11px] text-slate-500">{selectedCandidate.role}</p>
                <div className="mt-1.5 flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 w-fit">
                  <Clock size={10} className="text-amber-600 shrink-0" />
                  <span className="text-[10px] font-500 text-amber-700">{selectedCandidate.availabilityLabel}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Duration */}
      <section>
        <Label>Interview Duration</Label>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
          {DURATIONS.map((d) => (
            <button
              key={d}
              onClick={() => onDurationChange(d)}
              className={clsx(
                'rounded-lg py-1.5 text-xs font-500 transition',
                duration === d
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-500 hover:text-slate-700',
              )}
            >
              {DURATION_LABELS[d]}
            </button>
          ))}
        </div>
      </section>

      {/* Engineer Filter */}
      <section>
        <Label>Filter by Engineer</Label>
        <div className="flex flex-col gap-1">
          <FilterItem
            active={filterEngineerId === 'all'}
            onClick={() => onFilterChange('all')}
            dot="#94a3b8"
            name="All Engineers"
            sub="Show all"
          />
          {engineers.map((eng) => (
            <FilterItem
              key={eng.id}
              active={filterEngineerId === eng.id}
              onClick={() => onFilterChange(eng.id)}
              dot={eng.color}
              name={eng.name}
              sub={eng.role}
            />
          ))}
        </div>
      </section>

      {/* Legend */}
      <section>
        <Label>Legend</Label>
        <div className="flex flex-col gap-2">
          <LegendItem color="bg-emerald-100 border border-emerald-400" label="Overlap — click to book" />
          <LegendItem color="bg-slate-100 border border-slate-200" label="Engineer available" />
          <LegendItem color="bg-red-50 border border-red-200" label="Slot already booked" />
          <LegendItem color="bg-white border border-slate-200" label="Not available" />
        </div>
        <div className="mt-3 border-t border-slate-100 pt-3">
          <p className="mb-1.5 text-[10px] font-500 uppercase tracking-wider text-slate-400">Engineers</p>
          {engineers.map((eng) => (
            <div key={eng.id} className="flex items-center gap-2 py-0.5">
              <div className="h-2.5 w-2.5 rounded-sm" style={{ background: eng.color }} />
              <span className="text-[11px] text-slate-600">{eng.name}</span>
            </div>
          ))}
        </div>
      </section>
    </aside>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 text-[10px] font-500 uppercase tracking-widest text-slate-400">{children}</p>
  )
}

function FilterItem({
  active, onClick, dot, name, sub,
}: {
  active: boolean; onClick: () => void; dot: string; name: string; sub: string
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition',
        active ? 'bg-slate-100' : 'hover:bg-slate-50',
      )}
    >
      <div className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: dot }} />
      <div className="min-w-0">
        <p className={clsx('truncate text-[12px]', active ? 'font-500 text-slate-900' : 'font-400 text-slate-700')}>
          {name}
        </p>
        <p className="truncate text-[10px] text-slate-400">{sub}</p>
      </div>
    </button>
  )
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`h-3.5 w-3.5 shrink-0 rounded-[3px] ${color}`} />
      <span className="text-[11px] text-slate-500">{label}</span>
    </div>
  )
}
