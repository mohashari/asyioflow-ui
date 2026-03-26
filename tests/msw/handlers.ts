import { http, HttpResponse } from 'msw'

export const handlers = [
  http.get('/api/jobs', () => HttpResponse.json([])),
  http.get('/api/jobs/:id', () => HttpResponse.json(null, { status: 404 })),
  http.delete('/api/jobs/:id', () => new HttpResponse(null, { status: 204 })),
  http.get('/api/metrics', () => HttpResponse.text('# HELP\n')),
  http.post('/api/run-workflow', () =>
    HttpResponse.json({ steps: {}, status: 'completed' })
  ),
]
