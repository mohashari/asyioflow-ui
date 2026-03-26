import { render, screen } from '@testing-library/react'
import { JobStatusBadge } from '@/components/JobStatusBadge'

const cases = [
  ['pending', 'gray'],
  ['queued', 'yellow'],
  ['running', 'blue'],
  ['completed', 'green'],
  ['failed', 'red'],
  ['dead', 'red'],
] as const

describe('JobStatusBadge', () => {
  it.each(cases)('renders %s with %s color class', (status, color) => {
    const { container } = render(<JobStatusBadge status={status} />)
    const badge = container.firstChild as HTMLElement
    expect(badge.className).toMatch(color)
    expect(badge.textContent?.toLowerCase()).toBe(status)
  })

  it('renders all 6 statuses without throwing', () => {
    const statuses = ['pending', 'queued', 'running', 'completed', 'failed', 'dead'] as const
    statuses.forEach((s) => {
      expect(() => render(<JobStatusBadge status={s} />)).not.toThrow()
    })
  })
})
