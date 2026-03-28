import { test, expect } from '@playwright/test'

const WORKFLOW_RESULT = {
  status: 'completed',
  steps: {
    fetch: {
      id: 'job-aaa', type: 'http-fetch', status: 'completed', priority: 5,
      attempts: 1, max_retries: 3, payload: {}, error: null, run_at: null,
      created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
    },
    transform: {
      id: 'job-ccc', type: 'data-transform', status: 'completed', priority: 5,
      attempts: 1, max_retries: 3, payload: {}, error: null, run_at: null,
      created_at: '2026-01-01T00:00:30Z', updated_at: '2026-01-01T00:00:30Z',
    },
    load: {
      id: 'job-bbb', type: 'db-load', status: 'completed', priority: 5,
      attempts: 1, max_retries: 3, payload: {}, error: null, run_at: null,
      created_at: '2026-01-01T00:01:00Z', updated_at: '2026-01-01T00:01:00Z',
    },
  },
}

test.beforeEach(async ({ page }) => {
  await page.route('**/api/jobs', (route) => route.fulfill({ json: [] }))
  await page.route('**/api/jobs/stream', (route) =>
    route.fulfill({ contentType: 'text/event-stream', body: ': heartbeat\n\n' })
  )
  await page.route('**/api/run-workflow', (route) =>
    route.fulfill({ json: WORKFLOW_RESULT })
  )
})

test('submit workflow renders DAG with 3 nodes', async ({ page }) => {
  await page.goto('/workflows')
  await page.click('button:has-text("Run Workflow")')
  // Wait for DAG container to appear
  const flow = page.locator('.react-flow, [data-testid="react-flow"]')
  await expect(flow).toBeVisible({ timeout: 5000 })
  // Assert 3 nodes rendered — DAG is built from the textarea JSON (fetch, transform, load)
  const nodes = page.locator('.react-flow__node')
  await expect(nodes).toHaveCount(3, { timeout: 5000 })
})
