# asyioflow-ui

[![CI](https://github.com/mohashari/asyioflow-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/mohashari/asyioflow-ui/actions/workflows/ci.yml)

Real-time monitoring dashboard for [AysioFlow](https://github.com/mohashari/asyioflow-engine).

## Features

- Live job list with SSE updates (no polling)
- Job detail page with error inspection
- Workflow DAG runner with real-time step visualization (React Flow)
- Prometheus metrics summary cards

## Quick Start

```bash
npm install
ENGINE_URL=http://localhost:8080 npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

Next.js 14 · TypeScript · Tailwind CSS · React Flow · @asyioflow/sdk
