export function LoadingSkeleton() {
  return (
    <div className="flex h-screen flex-col bg-slate-50">
      {/* Topbar skeleton */}
      <div className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-200" />
          <div className="space-y-1.5">
            <div className="h-3 w-32 animate-pulse rounded bg-slate-200" />
            <div className="h-2 w-20 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
        <div className="h-7 w-24 animate-pulse rounded-lg bg-slate-200" />
      </div>

      <div className="flex flex-1">
        {/* Sidebar skeleton */}
        <div className="w-64 shrink-0 border-r border-slate-200 bg-white p-4 space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-2 w-16 animate-pulse rounded bg-slate-200" />
              <div className="h-9 w-full animate-pulse rounded-lg bg-slate-100" />
            </div>
          ))}
        </div>

        {/* Calendar skeleton */}
        <div className="flex-1 p-6">
          <div className="mb-4 grid grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
          <div className="h-[500px] w-full animate-pulse rounded-2xl bg-slate-200" />
        </div>
      </div>
    </div>
  )
}
