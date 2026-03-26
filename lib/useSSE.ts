'use client'

import { useEffect, useRef } from 'react'

const MAX_BACKOFF_MS = 30_000

export function useSSE<T = unknown>(url: string, onMessage: (data: T) => void): void {
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  useEffect(() => {
    let retryDelay = 1000
    let es: EventSource
    let stopped = false

    function connect() {
      es = new EventSource(url)
      es.onmessage = (event) => {
        try {
          onMessageRef.current(JSON.parse(event.data) as T)
        } catch {
          // ignore malformed events
        }
      }
      es.onerror = () => {
        es.onerror = null  // prevent multiple fires
        es.close()
        if (stopped) return
        setTimeout(() => {
          if (!stopped) connect()
        }, retryDelay)
        retryDelay = Math.min(retryDelay * 2, MAX_BACKOFF_MS)
      }
      es.onopen = () => {
        retryDelay = 1000 // reset backoff on successful connect
      }
    }

    connect()
    return () => {
      stopped = true
      es?.close()
    }
  }, [url])
}
