import { useState, useEffect } from 'react'
import { fetchEngineers, fetchCandidates } from '@/services/api'
import type { Engineer, Candidate } from '@/types'

interface UseSchedulerDataReturn {
  engineers: Engineer[]
  candidates: Candidate[]
  loading: boolean
  error: string | null
}

export function useSchedulerData(): UseSchedulerDataReturn {
  const [engineers, setEngineers] = useState<Engineer[]>([])
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        setLoading(true)
        setError(null)
        const [engs, cands] = await Promise.all([fetchEngineers(), fetchCandidates()])
        if (!cancelled) {
          setEngineers(engs)
          setCandidates(cands)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load data')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [])

  return { engineers, candidates, loading, error }
}
