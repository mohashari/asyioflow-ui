# Changelog

## [0.1.0] - 2026-03-28

### Added
- Dashboard page with live stats (total, active, completed, failed)
- Jobs list with status filter and real-time SSE updates
- Job detail page with payload viewer and cancel action
- Workflow DAG runner with React Flow visualization
- Prometheus metrics summary page (4 cards)
- Next.js API proxy routes (all engine calls server-side)
- JobsContext global state with useReducer + SSE dispatch
- Playwright E2E tests (mocked, no engine required)
- GitHub Actions CI matrix (Node 20/22) + Docker release workflow
