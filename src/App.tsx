import { useState } from 'react'
import clsx from 'clsx'
import { Calendar, ListChecks } from 'lucide-react'
import { Topbar } from '@/components/Topbar'
import { Sidebar } from '@/components/Sidebar'
import { CalendarGrid } from '@/components/CalendarGrid'
import { ScheduleModal } from '@/components/ScheduleModal'
import { ScheduledList } from '@/components/ScheduledList'
import { StatsBar } from '@/components/StatsBar'
import { ToastStack } from '@/components/ToastStack'
import { TestPanel } from '@/components/TestPanel'
import { LoadingSkeleton } from '@/components/LoadingSkeleton'
import { useSchedulerData } from '@/hooks/useSchedulerData'
import { useScheduler } from '@/hooks/useScheduler'
import { runAllTests } from '@/test/runTests'
import type { TestResult } from '@/test/runTests'
import type { ActiveTab } from '@/types'

export default function App() {
  const { engineers, candidates, loading, error } = useSchedulerData()
  const [testResults, setTestResults] = useState<TestResult[] | null>(null)
  const [showTests, setShowTests] = useState(false)

  const scheduler = useScheduler(engineers, candidates)

  const handleRunTests = () => {
    const results = runAllTests()
    setTestResults(results)
    setShowTests(true)
  }

  if (loading) return <LoadingSkeleton />

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-500 text-red-600">Failed to load data</p>
          <p className="mt-1 text-xs text-slate-400">{error}</p>
        </div>
      </div>
    )
  }

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode; count?: number }[] = [
    {
      id: 'calendar',
      label: 'Calendar',
      icon: <Calendar size={14} />,
    },
    {
      id: 'scheduled',
      label: 'Scheduled',
      icon: <ListChecks size={14} />,
      count: scheduler.scheduledForCandidate.length,
    },
  ]

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50">
      <Topbar onRunTests={handleRunTests} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          candidates={candidates}
          engineers={engineers}
          selectedCandidateId={scheduler.selectedCandidate?.id ?? ''}
          onCandidateChange={scheduler.setSelectedCandidateId}
          filterEngineerId={scheduler.filterEngineerId}
          onFilterChange={scheduler.setFilterEngineerId}
          duration={scheduler.duration}
          onDurationChange={scheduler.setDuration}
          selectedCandidate={scheduler.selectedCandidate}
        />

        {/* Main area */}
        <main className="flex flex-1 flex-col overflow-y-auto p-6 scrollbar-thin">
          {/* Page header */}
          <div className="mb-5 flex items-start justify-between">
            <div>
              <h1 className="text-lg font-600 tracking-tight text-slate-900">
                {scheduler.selectedCandidate?.name ?? 'Select a candidate'}
              </h1>
              <p className="mt-0.5 text-sm text-slate-400">
                {scheduler.selectedCandidate?.role} · Green slots are bookable overlaps
              </p>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => scheduler.setActiveTab(tab.id)}
                  className={clsx(
                    'flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-500 transition',
                    scheduler.activeTab === tab.id
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-700',
                  )}
                >
                  {tab.icon}
                  {tab.label}
                  {tab.count !== undefined && tab.count > 0 && (
                    <span
                      className={clsx(
                        'rounded-full px-1.5 py-0.5 text-[10px] font-600 leading-none',
                        scheduler.activeTab === tab.id
                          ? 'bg-white/20 text-white'
                          : 'bg-brand-100 text-brand-700',
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <StatsBar
            candidateSlots={scheduler.selectedCandidate?.availability.length ?? 0}
            overlapCount={scheduler.totalOverlapCount}
            scheduledCount={scheduler.scheduledForCandidate.length}
            duration={scheduler.duration}
          />

          {/* Tab content */}
          {scheduler.activeTab === 'calendar' && (
            <CalendarGrid
              candidate={scheduler.selectedCandidate}
              visibleEngineers={scheduler.visibleEngineers}
              allOverlapKeys={scheduler.allOverlapKeys}
              candidateSlotSet={scheduler.candidateSlotSet}
              engineerSlotSets={scheduler.engineerSlotSets}
              scheduledInterviews={scheduler.scheduledInterviews}
              duration={scheduler.duration}
              onSlotClick={scheduler.handleSlotClick}
            />
          )}

          {scheduler.activeTab === 'scheduled' && (
            <ScheduledList
              interviews={scheduler.scheduledForCandidate}
              candidate={scheduler.selectedCandidate}
              engineers={engineers}
            />
          )}

          {/* Test panel */}
          {showTests && testResults && (
            <TestPanel results={testResults} onClose={() => setShowTests(false)} />
          )}
        </main>
      </div>

      {/* Modals & overlays */}
      {scheduler.pendingSlot && scheduler.selectedCandidate && (
        <ScheduleModal
          pendingSlot={scheduler.pendingSlot}
          candidate={scheduler.selectedCandidate}
          duration={scheduler.duration}
          onConfirm={scheduler.confirmInterview}
          onDismiss={scheduler.dismissPending}
        />
      )}

      <ToastStack toasts={scheduler.toasts} onDismiss={scheduler.dismissToast} />
    </div>
  )
}
