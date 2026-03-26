'use client'

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  type ReactNode,
} from 'react'
import type { Job } from '@asyioflow/sdk'
import { getJobs } from '@/lib/api'
import { useSSE } from '@/lib/useSSE'

type Action =
  | { type: 'SET_JOBS'; jobs: Job[] }
  | { type: 'UPSERT_JOB'; job: Job }

function reducer(state: Job[], action: Action): Job[] {
  switch (action.type) {
    case 'SET_JOBS':
      return action.jobs
    case 'UPSERT_JOB': {
      const exists = state.some((j) => j.id === action.job.id)
      if (exists) return state.map((j) => (j.id === action.job.id ? action.job : j))
      return [action.job, ...state]
    }
    default:
      return state
  }
}

interface JobsContextValue {
  jobs: Job[]
  loading: boolean
  error: string | null
}

const JobsContext = createContext<JobsContextValue>({
  jobs: [],
  loading: true,
  error: null,
})

export function useJobs(): JobsContextValue {
  return useContext(JobsContext)
}

export function JobsProvider({ children }: { children: ReactNode }) {
  const [jobs, dispatch] = useReducer(reducer, [])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getJobs()
      .then((data) => dispatch({ type: 'SET_JOBS', jobs: data }))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  useSSE<Job>('/api/jobs/stream', (job) => {
    dispatch({ type: 'UPSERT_JOB', job })
  })

  return (
    <JobsContext.Provider value={{ jobs, loading, error }}>
      {children}
    </JobsContext.Provider>
  )
}
