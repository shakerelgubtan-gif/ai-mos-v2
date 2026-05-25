# AI-MOS v2.0 — AI Marketing Operating System

An autonomous, multi-agent B2B SaaS marketing platform. Centered Google-Health-2026-inspired UI on top of a LangGraph agentic AI brain.

> See [`PLAN.md`](./PLAN.md) for the complete architecture, folder structure, and phased roadmap.

## Quickstart (Frontend)

```bash
cd apps/web
pnpm install
pnpm dev
```

Open http://localhost:3001

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 15, TypeScript, TailwindCSS, Shadcn UI, Zustand, React Query |
| AI Engine | FastAPI, LangChain, LangGraph |
| Data | Supabase (Postgres + pgvector), Upstash Redis |
| Workflows | Temporal.io / Inngest, Activepieces |
| Hosting | Vercel (web), AWS ECS (ai-engine) |

## Workspace Layout

```
apps/web         → Next.js 15 dashboard
apps/ai-engine   → FastAPI + LangGraph agents
packages/*       → shared types & config
infra/*          → supabase migrations, docker
```
