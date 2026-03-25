import { CheckCircle2, XCircle, X, FlaskConical } from 'lucide-react'
import type { TestResult } from '@/test/runTests'

interface TestPanelProps {
  results: TestResult[]
  onClose: () => void
}

export function TestPanel({ results, onClose }: TestPanelProps) {
  const passed = results.filter((r) => r.passed).length
  const failed = results.length - passed

  return (
    <div className="mt-5 rounded-2xl border border-slate-200 bg-white shadow-sm animate-slide-up">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <FlaskConical size={16} className="text-slate-500" />
          <div>
            <p className="text-sm font-600 text-slate-900">Unit Test Results</p>
            <p className="text-xs text-slate-400 mt-0.5">
              <span className="text-emerald-600 font-500">{passed} passing</span>
              {failed > 0 && <span className="ml-2 text-red-500 font-500">{failed} failing</span>}
              <span className="ml-2">· {results.length} total</span>
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <X size={15} />
        </button>
      </div>

      <div className="divide-y divide-slate-50 p-2">
        {results.map((result, i) => (
          <div
            key={i}
            className={`flex items-start gap-3 rounded-lg px-3 py-2.5 ${result.passed ? 'hover:bg-emerald-50/50' : 'hover:bg-red-50/50'}`}
          >
            {result.passed ? (
              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" />
            ) : (
              <XCircle size={15} className="mt-0.5 shrink-0 text-red-500" />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-600 ${result.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}
                >
                  {result.passed ? 'PASS' : 'FAIL'}
                </span>
                <p className="font-mono text-xs text-slate-700">{result.name}</p>
              </div>
              {result.error && (
                <p className="mt-1 font-mono text-[11px] text-red-500">{result.error}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Summary bar */}
      <div className="border-t border-slate-100 px-5 py-3">
        <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${(passed / results.length) * 100}%` }}
          />
        </div>
        <p className="mt-1.5 text-[10px] text-slate-400 text-right">
          {Math.round((passed / results.length) * 100)}% pass rate
        </p>
      </div>
    </div>
  )
}
