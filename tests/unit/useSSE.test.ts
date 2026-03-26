import { renderHook, act } from '@testing-library/react'
import { useSSE } from '@/lib/useSSE'

// Mock EventSource
class MockEventSource {
  static instances: MockEventSource[] = []
  url: string
  onmessage: ((e: MessageEvent) => void) | null = null
  onerror: ((e: Event) => void) | null = null
  onopen: ((e: Event) => void) | null = null
  readyState = 1
  CONNECTING = 0; OPEN = 1; CLOSED = 2

  constructor(url: string) {
    this.url = url
    MockEventSource.instances.push(this)
  }
  close() { this.readyState = 2 }
  simulateMessage(data: string) {
    this.onmessage?.({ data } as MessageEvent)
  }
  simulateError() {
    this.readyState = 0
    this.onerror?.(new Event('error'))
  }
}

beforeEach(() => {
  MockEventSource.instances = []
  ;(global as any).EventSource = MockEventSource
})

describe('useSSE', () => {
  it('calls onMessage when an event arrives', () => {
    const onMessage = jest.fn()
    renderHook(() => useSSE('/api/jobs/stream', onMessage))
    const source = MockEventSource.instances[0]
    act(() => source.simulateMessage('{"id":"abc","status":"running"}'))
    expect(onMessage).toHaveBeenCalledWith({ id: 'abc', status: 'running' })
  })

  it('closes EventSource on unmount', () => {
    const { unmount } = renderHook(() => useSSE('/api/jobs/stream', jest.fn()))
    const source = MockEventSource.instances[0]
    unmount()
    expect(source.readyState).toBe(2)
  })

  it('reconnects after error', () => {
    jest.useFakeTimers()
    const { unmount } = renderHook(() => useSSE('/api/jobs/stream', jest.fn()))
    const source1 = MockEventSource.instances[0]
    act(() => source1.simulateError())
    act(() => jest.advanceTimersByTime(1100)) // backoff: 1s
    expect(MockEventSource.instances.length).toBe(2)
    unmount()
    jest.clearAllTimers()
    jest.useRealTimers()
  })
})
