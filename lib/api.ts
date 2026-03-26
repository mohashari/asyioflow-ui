import type { Job } from '@asyioflow/sdk'

async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(path, init)
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`)
  return res
}

export async function getJobs(): Promise<Job[]> {
  const res = await apiFetch('/api/jobs')
  return res.json()
}

export async function getJob(id: string): Promise<Job> {
  const res = await apiFetch(`/api/jobs/${id}`)
  return res.json()
}

export async function cancelJob(id: string): Promise<void> {
  await apiFetch(`/api/jobs/${id}`, { method: 'DELETE' })
}

export async function getMetrics(): Promise<string> {
  const res = await apiFetch('/api/metrics')
  return res.text()
}
