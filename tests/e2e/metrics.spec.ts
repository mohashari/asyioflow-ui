import { test, expect } from '@playwright/test'

const PROMETHEUS_TEXT = `
# HELP asyioflow_jobs_submitted_total Total jobs submitted
# TYPE asyioflow_jobs_submitted_total counter
asyioflow_jobs_submitted_total 100
asyioflow_jobs_completed_total 95
asyioflow_jobs_failed_total 3
asyioflow_queue_depth 2
`

test.beforeEach(async ({ page }) => {
  await page.route('**/api/jobs', (route) => route.fulfill({ json: [] }))
  await page.route('**/api/jobs/stream', (route) =>
    route.fulfill({ contentType: 'text/event-stream', body: ': heartbeat\n\n' })
  )
  await page.route('**/api/metrics', (route) =>
    route.fulfill({ contentType: 'text/plain', body: PROMETHEUS_TEXT })
  )
})

test('metrics page shows 4 cards with numeric values', async ({ page }) => {
  await page.goto('/metrics')
  // Scope to the card value paragraphs (text-3xl bold) to avoid matching other page content
  const values = page.locator('p.text-3xl')
  await expect(values.nth(0)).toHaveText('100')
  await expect(values.nth(1)).toHaveText('95')
  await expect(values.nth(2)).toHaveText('3')
  await expect(values.nth(3)).toHaveText('2')
})

test('metrics page shows all 4 card titles', async ({ page }) => {
  await page.goto('/metrics')
  await expect(page.locator('text=Jobs Submitted')).toBeVisible()
  await expect(page.locator('text=Jobs Completed')).toBeVisible()
  await expect(page.locator('text=Jobs Failed')).toBeVisible()
  await expect(page.locator('text=Queue Depth')).toBeVisible()
})
