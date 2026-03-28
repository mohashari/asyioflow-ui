import { test, expect } from '@playwright/test'

// IDs are exactly 8 chars so job.id.slice(0,8) in JobsTable renders the full ID
const THREE_JOBS = [
  {
    id: 'aaaa0001', type: 'email', status: 'running', priority: 5,
    attempts: 1, max_retries: 3, payload: {}, error: null, run_at: null,
    created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'bbbb0002', type: 'report', status: 'completed', priority: 5,
    attempts: 1, max_retries: 3, payload: {}, error: null, run_at: null,
    created_at: '2026-01-01T00:01:00Z', updated_at: '2026-01-01T00:01:00Z',
  },
  {
    id: 'cccc0003', type: 'sync', status: 'failed', priority: 1,
    attempts: 3, max_retries: 3, payload: {}, error: 'timeout', run_at: null,
    created_at: '2026-01-01T00:02:00Z', updated_at: '2026-01-01T00:02:00Z',
  },
]

test.beforeEach(async ({ page }) => {
  await page.route('**/api/jobs', (route) => route.fulfill({ json: THREE_JOBS }))
  await page.route('**/api/jobs/stream', (route) =>
    route.fulfill({ contentType: 'text/event-stream', body: ': heartbeat\n\n' })
  )
})

test('jobs list shows 3 rows', async ({ page }) => {
  await page.goto('/jobs')
  const rows = page.locator('tbody tr')
  await expect(rows).toHaveCount(3)
})

test('filter by running shows 1 row', async ({ page }) => {
  await page.goto('/jobs')
  await page.selectOption('[aria-label="Filter by status"]', 'running')
  const rows = page.locator('tbody tr')
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText('email')
})

test('navigate to job detail', async ({ page }) => {
  await page.route('**/api/jobs/aaaa0001', (route) =>
    route.fulfill({ json: THREE_JOBS[0] })
  )
  await page.goto('/jobs')
  await page.click('text=aaaa0001')
  await expect(page).toHaveURL('/jobs/aaaa0001')
  await expect(page.locator('text=email').first()).toBeVisible()
})

test('job detail shows error alert for failed job', async ({ page }) => {
  const failedJob = {
    id: 'cccc0003', type: 'sync', status: 'failed', priority: 1,
    attempts: 3, max_retries: 3, payload: {}, error: 'connection refused',
    run_at: null, created_at: '2026-01-01T00:02:00Z', updated_at: '2026-01-01T00:02:00Z',
  }
  await page.route('**/api/jobs/cccc0003', (route) =>
    route.fulfill({ json: failedJob })
  )
  await page.goto('/jobs/cccc0003')
  await expect(page.locator('[role="alert"].bg-red-50, [data-testid="error-alert"]')).toBeVisible({ timeout: 5000 })
  await expect(page.locator('text=connection refused')).toBeVisible()
})
