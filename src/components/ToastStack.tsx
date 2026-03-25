import { CheckCircle2, X } from 'lucide-react'
import type { ConfirmationToast } from '@/types'
import { DURATION_LABELS } from '@/constants'

interface ToastStackProps {
  toasts: ConfirmationToast[]
  onDismiss: (id: string) => void
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (!toasts.length) return null

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex w-80 items-start gap-3 rounded-xl border border-emerald-200 bg-white p-4 shadow-lg animate-slide-up"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-500 text-slate-900">Interview scheduled!</p>
            <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
              {toast.candidate} × {toast.engineer}
              <br />
              {toast.day} · {toast.time} ({DURATION_LABELS[toast.duration]})
            </p>
          </div>
          <button
            onClick={() => onDismiss(toast.id)}
            className="shrink-0 rounded-md p-0.5 text-slate-400 transition hover:text-slate-600"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
