# AI-MOS v2.0 — Final Delivery Document

> **Date:** May 2026  
> **Version:** 2.0.0  
> **Status:** Production-Ready  
> **Maintainer:** Senior Software Architect

---

## Table of Contents

1. [Deployment Strategy](#1-deployment-strategy)
2. [Environment Variables Checklist](#2-environment-variables-checklist)
3. [Maintenance Guide](#3-maintenance-guide)
4. [Future Roadmap — Phase 3](#4-future-roadmap--phase-3)
5. [Quick Reference](#5-quick-reference)

---

## 1. Deployment Strategy

### 1.1 Architecture Overview

```
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│   Vercel     │──────▶│   Render     │──────▶│  Supabase   │
│  (Next.js)   │      │  (FastAPI)   │      │ (Postgres)  │
└──────────────┘      └──────────────┘      └──────────────┘
       │                     │                    │
       ▼                     ▼                    ▼
   Public URL            Private URL         pgvector / Auth
```

- **`apps/web`** → Vercel (edge-deployed, auto-scaling)
- **`apps/ai-engine`** → Render (Docker container, background workers)
- **Data layer** → Supabase (Postgres + Auth + pgvector)

---

### 1.2 Deploy `apps/web` to Vercel

#### Prerequisites
- Vercel account linked to GitHub repo
- Node.js 20+ (specified in `engines`)

#### Step-by-Step

```bash
# 1. Install Vercel CLI (if not already)
npm i -g vercel

# 2. From the repo root, link the web app
vercel --cwd apps/web

# 3. During setup, Vercel will ask:
#    - "Which scope?" → Select your team
#    - "Link to existing project?" → Yes, if re-deploying
#    - "Build command?" → pnpm build (auto-detected from package.json)
#    - "Output directory?" → .next

# 4. Set environment variables (see §2)
vercel env add NEXT_PUBLIC_SUPABASE_URL        # production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY   # production
vercel env add NEXT_PUBLIC_AI_ENGINE_URL       # production

# 5. Deploy
vercel --cwd apps/web --prod
```

#### Vercel Build Settings
| Setting | Value |
|---|---|
| Framework Preset | Next.js |
| Build Command | `pnpm build` |
| Output Directory | `.next` |
| Install Command | `pnpm install` |
| Node Version | `20.x` |

#### Important Notes
- The `[locale]` dynamic segment is auto-routed by Next.js App Router — no extra Vercel config needed.
- `middleware.ts` runs at the edge; ensure it does not use Node-only APIs.
- Static assets in `public/` are served from Vercel’s CDN automatically.

---

### 1.3 Deploy `apps/ai-engine` to Render

#### Prerequisites
- Render account (Starter plan minimum for background workers)
- Docker installed locally for testing

#### Step-by-Step

```bash
# 1. Ensure Dockerfile exists at apps/ai-engine/Dockerfile
#    (already provided in the repo)

# 2. Create a new "Web Service" on Render
#    - Build from: Dockerfile
#    - Root directory: apps/ai-engine
#    - Plan: Starter (512 MB RAM, 1 CPU)

# 3. Set environment variables in Render Dashboard (see §2)
#    - OPENAI_API_KEY
#    - SUPABASE_URL
#    - SUPABASE_SERVICE_ROLE_KEY
#    - CORS_ORIGINS=https://your-vercel-domain.vercel.app

# 4. Deploy — Render auto-builds from Dockerfile
```

#### Dockerfile Reference (`apps/ai-engine/Dockerfile`)

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Health Check
Render should ping `/health` every 30s. Expected response:
```json
{
  "status": "ok",
  "version": "0.1.0",
  "agents": ["brand_strategist", "marketing_expert", "copywriter", ...]
}
```

---

### 1.4 Connecting Web ↔ AI-Engine

After both services are live, update the frontend env:

```bash
# Vercel dashboard → Project Settings → Environment Variables
NEXT_PUBLIC_AI_ENGINE_URL=https://ai-engine-xxxx.onrender.com
```

Then redeploy the frontend:
```bash
vercel --cwd apps/web --prod
```

---

## 2. Environment Variables Checklist

### 2.1 `apps/web` (Next.js — Vercel)

| Variable | Required | Source | Description |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | **Yes** | Supabase → Project Settings | Public Supabase API URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Yes** | Supabase → Project Settings | Public anon key for client-side auth |
| `NEXT_PUBLIC_AI_ENGINE_URL` | **Yes** | Render dashboard URL | FastAPI backend base URL |
| `NEXT_PUBLIC_APP_URL` | No | Vercel deployment URL | Used for OAuth callbacks |

### 2.2 `apps/ai-engine` (FastAPI — Render)

| Variable | Required | Source | Description |
|---|---|---|---|
| `OPENAI_API_KEY` | **Yes** | OpenAI Dashboard | LLM inference for Brand Strategist Agent |
| `SUPABASE_URL` | **Yes** | Supabase → Project Settings | Postgres connection |
| `SUPABASE_SERVICE_ROLE_KEY` | **Yes** | Supabase → Project Settings | Server-side admin key (never expose to client) |
| `CORS_ORIGINS` | **Yes** | Vercel deployment URL | Comma-separated allowed origins |
| `PORT` | No | Render auto-sets | Defaults to `8000` |

### 2.3 Optional / Phase 3 Variables

| Variable | Phase | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | 3 | Claude fallback for long-context tasks |
| `UPSTASH_REDIS_REST_URL` | 3 | Rate-limiting + job queues |
| `UPSTASH_REDIS_REST_TOKEN` | 3 | Redis auth token |
| `HEYGEN_API_KEY` | 3 | AI avatar video generation |
| `REPLICATE_API_TOKEN` | 3 | Image generation via SDXL |
| `INNGEST_EVENT_KEY` | 3 | Background workflow orchestration |
| `INNGEST_SIGNING_KEY` | 3 | Inngest webhook verification |

### 2.4 Security Rules

- **Never commit `.env` files.** The repo already has `.env.example` and `.gitignore` protections.
- **Never expose `SUPABASE_SERVICE_ROLE_KEY`** in any frontend bundle. It is server-only.
- **Rotate `OPENAI_API_KEY` quarterly.** Use OpenAI’s key management dashboard.
- **Set `CORS_ORIGINS`** to your exact Vercel domain. Do NOT use `*` in production.

---

## 3. Maintenance Guide

### 3.1 Database Migrations (Supabase)

AI-MOS uses Supabase’s built-in migrations via the CLI.

```bash
# 1. Install Supabase CLI
npm install -g supabase

# 2. Link your project
supabase link --project-ref <project-ref>

# 3. Create a new migration
supabase migration new add_campaigns_table

# 4. Edit the generated SQL in supabase/migrations/
# 5. Apply locally
supabase db push

# 6. Apply to production (CI/CD should do this automatically)
supabase db push --linked
```

**Current schema files are in:** `supabase/migrations/`

Key tables:
- `brands` — brand rows with `owner_id` (RLS protected)
- `brand_dna` — DNA chunks with pgvector embeddings
- `profiles` — user metadata (linked to `auth.users`)

---

### 3.2 Monitoring FastAPI Logs

#### Local Development
```bash
cd apps/ai-engine
python main.py
# Logs print to stdout with format:
# 2026-05-25 03:30:00 · INFO · [ai-engine] startup — agents idle
```

#### Production (Render)
1. Open Render Dashboard → Service → Logs
2. Filter by level:
   - `level:error` → unhandled 500s (our global handler logs tracebacks here)
   - `level:warning` → rate limits, slow requests
   - `level:info` → startup/shutdown, brand creations

#### Critical Log Patterns to Watch
| Pattern | Meaning | Action |
|---|---|---|
| `"Unhandled exception"` | Backend crash | Check traceback, file GitHub issue |
| `"brand insert failed"` | Supabase connection error | Verify `SUPABASE_URL` / network |
| `"Agent run failed"` | OpenAI/LangGraph error | Check `OPENAI_API_KEY` validity |
| `"Cleanup of orphan brand"` | Partial failure | Manual DB cleanup may be needed |

---

### 3.3 Running the Test Suite

#### Unit Tests (Frontend)
```bash
# From apps/web
npm run test        # Vitest unit tests
npm run test:e2e    # Playwright E2E tests
```

#### E2E Test Matrix
| Test File | What It Validates |
|---|---|
| `e2e/language-switch.spec.ts` | EN ↔ AR switching, URL params, `dir=rtl` |
| `e2e/dark-mode.spec.ts` | Theme toggle, persistence, system preference |

#### CI/CD Pipeline (GitHub Actions Example)
```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - run: pnpm install
      - run: pnpm -r lint
      - run: pnpm --filter @ai-mos/web test:e2e
```

#### Manual Ownership Check (Security Audit)
```bash
# Simulate a user trying to access another brand's data
curl -H "Authorization: Bearer <attacker_jwt>" \
  https://ai-engine-xxxx.onrender.com/api/v1/brands/<victim_brand_id>

# Expected: 403 Forbidden — "Not your brand"
# If you get 200, the ownership check is broken.
```

---

## 4. Future Roadmap — Phase 3

### 4.1 Move `generate_campaign` from Stub to LangGraph

**Current state:** `POST /api/v1/campaigns/generate` returns a hardcoded stub.

**Phase 3 implementation:**

1. **Create agent modules** (`apps/ai-engine/agents/`):
   - `marketing_expert.py` — audience segmentation
   - `copywriter.py` — caption/variation generation
   - `visual_designer.py` — image prompt engineering
   - `video_creator.py` — script + avatar generation
   - `analyst.py` — performance prediction

2. **Build the LangGraph workflow** (`apps/ai-engine/graph/builder.py`):
   ```python
   from langgraph.graph import StateGraph
   from agents.brand_strategist import strategist_node
   from agents.copywriter import copywriter_node
   # ... etc

   builder = StateGraph(AgentState)
   builder.add_node("strategist", strategist_node)
   builder.add_node("copywriter", copywriter_node)
   builder.add_edge("strategist", "copywriter")
   builder.set_entry_point("strategist")
   graph = builder.compile()
   ```

3. **Wire into the endpoint**:
   Replace the stub `return GenerateCampaignResponse(...)` with:
   ```python
   final_state = graph.invoke({
       "brand_id": req.brand_id,
       "goal": req.goal,
       "channel": req.channel,
   })
   ```

4. **Persist results** to `kanban_tasks` table (see §4.2).

---

### 4.2 Replace Mock Kanban with Real Database API

**Current state:** `lib/mock/kanban.ts` serves static cards.

**Phase 3 implementation:**

1. **Create the `kanban_tasks` table**:
   ```sql
   create table kanban_tasks (
     id uuid primary key default gen_random_uuid(),
     brand_id uuid references brands(id) not null,
     title text not null,
     description text,
     status text check (status in ('ideas','generating','review','published')),
     agent_name text,
     channel text,
     progress int default 0,
     metric_label text,
     metric_value text,
     due_date date,
     approvals int default 0,
     created_at timestamptz default now()
   );
   ```

2. **Add fetcher** (`apps/web/lib/api/kanban.ts`):
   ```typescript
   export async function getKanbanTasks(brandId: string): Promise<KanbanTask[]> {
     const res = await authFetch(
       `${AI_ENGINE_URL}/api/v1/brands/${brandId}/kanban`
     );
     if (!res.ok) throw await parseApiError(res, "Failed to load tasks");
     return res.json();
   }
   ```

3. **Add backend endpoint** (`apps/ai-engine/main.py`):
   ```python
   @app.get("/api/v1/brands/{brand_id}/kanban")
   async def get_kanban(brand_id: str, user: CurrentUser = CurrentUserDep):
       # Enforce ownership, then query kanban_tasks
       # Return structured KanbanColumn[] for the frontend
   ```

4. **Update frontend**: Replace `import { board } from "@/lib/mock/kanban"` with `useQuery` hook calling the real API.

---

### 4.3 Additional Phase 3 Enhancements

| Feature | Description | Effort |
|---|---|---|
| **Human-in-the-Loop** | Add approval UI for "Client Review" column | Medium |
| **Real-time Updates** | WebSocket or SSE for agent progress bars | High |
| **Analytics Dashboard** | Connect `engagement_series` to real metrics | Medium |
| **Multi-brand Support** | Workspace switcher in sidebar | Low |
| **Webhook Integrations** | Auto-post approved content to Instagram/LinkedIn | High |

---

## 5. Quick Reference

### Useful Commands

```bash
# Start everything locally
pnpm dev                    # Next.js on :3001
python apps/ai-engine/main.py   # FastAPI on :8000

# Run tests
pnpm --filter @ai-mos/web test:e2e

# Lint everything
pnpm -r lint

# Build for production
pnpm --filter @ai-mos/web build
```

### Key Files

| File | Purpose |
|---|---|
| `apps/web/middleware.ts` | Auth guards, locale routing, E2E bypass |
| `apps/web/app/[locale]/error.tsx` | Global error boundary |
| `apps/ai-engine/main.py` | FastAPI entrypoint + exception handler |
| `apps/ai-engine/agents/brand_strategist.py` | LangGraph DNA extraction |
| `apps/web/lib/api/fetcher.ts` | `authFetch` + `parseApiError` |
| `apps/web/messages/en.json` | English translations |
| `apps/web/messages/ar.json` | Arabic translations |

### Support Contacts

- **Vercel Deployments:** https://vercel.com/docs
- **Render Hosting:** https://render.com/docs
- **Supabase Migrations:** https://supabase.com/docs/guides/cli
- **LangGraph Docs:** https://langchain-ai.github.io/langgraph/

---

> **Document Version:** 2.0.0  
> **Last Updated:** 2026-05-25  
> **Next Review:** Upon Phase 3 kickoff
