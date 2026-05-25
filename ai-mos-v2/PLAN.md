# AI-MOS v2.0 — Master Plan

> **Vision:** A fully autonomous multi-agent B2B SaaS marketing OS with a centered, Google Health 2026–inspired UI (Material You / Soft UI).

---

## 1. Monorepo Folder Structure

We adopt a pragmatic **monorepo** structure (pnpm workspaces) that cleanly separates the Next.js frontend from the FastAPI AI microservice and shared assets.

```
ai-mos-v2/
├── PLAN.md                          # ← this file
├── README.md
├── pnpm-workspace.yaml              # workspace definition
├── package.json                     # root scripts & devDeps
├── .env.example                     # global env template
├── .gitignore
│
├── apps/
│   ├── web/                         # Next.js 15 frontend (App Router, TS)
│   │   ├── app/
│   │   │   ├── (marketing)/         # public pages
│   │   │   ├── (app)/               # authenticated dashboard
│   │   │   │   ├── layout.tsx       # centered max-w-5xl shell
│   │   │   │   ├── dashboard/
│   │   │   │   ├── brand-dna/
│   │   │   │   ├── campaigns/
│   │   │   │   ├── content-review/  # Human-in-the-Loop UI
│   │   │   │   └── settings/
│   │   │   ├── api/                 # Next route handlers (BFF)
│   │   │   ├── layout.tsx
│   │   │   ├── globals.css          # Soft UI tokens
│   │   │   └── page.tsx
│   │   ├── components/
│   │   │   ├── ui/                  # shadcn primitives
│   │   │   ├── vitals/              # VitalSignsCard, ProgressRing, Sparkline
│   │   │   ├── agents/              # AgentStatusCard, AgentTimeline
│   │   │   └── layout/              # CenteredShell, TopNav, SideRail
│   │   ├── lib/
│   │   │   ├── supabase/            # client + server helpers
│   │   │   ├── api/                 # typed fetchers to FastAPI
│   │   │   ├── store/               # Zustand stores
│   │   │   └── query/               # React Query client
│   │   ├── hooks/
│   │   ├── types/
│   │   ├── public/
│   │   ├── tailwind.config.ts       # MD3 tokens
│   │   ├── postcss.config.mjs
│   │   ├── next.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── ai-engine/                   # FastAPI + LangGraph backend  ← CANONICAL AI SERVICE
│       ├── main.py                  # FastAPI entrypoint (current)
│       ├── requirements.txt         # current
│       ├── Dockerfile               # current
│       ├── .env.example             # current
│       ├── README.md                # current
│       ├── agents/                  # LangGraph nodes (one per persona)
│       │   ├── __init__.py          # current
│       │   ├── brand_strategist.py  # current (placeholder)
│       │   ├── marketing_expert.py  # planned
│       │   ├── copywriter.py        # planned
│       │   ├── visual_designer.py   # planned
│       │   ├── video_creator.py     # planned
│       │   ├── analyst.py           # planned
│       │   └── growth.py            # planned
│       ├── api/                     # planned · REST routes (v1)
│       │   ├── brand_dna.py
│       │   ├── campaigns.py
│       │   ├── content.py
│       │   └── feedback.py
│       ├── graph/                   # planned · LangGraph workflow assembly
│       │   ├── builder.py
│       │   ├── state.py             # shared AgentState schema
│       │   └── router.py
│       ├── rag/                     # planned · Brand DNA retrieval
│       │   ├── embeddings.py
│       │   ├── vector_store.py      # pgvector wrapper
│       │   └── ingest.py
│       ├── genes/                   # planned · Marketing Genes (RL weights)
│       ├── memory/                  # planned · Upstash Redis short-term memory
│       ├── integrations/            # planned · HeyGen, social APIs, Activepieces
│       ├── workflows/               # planned · Temporal/Inngest activities
│       ├── core/                    # planned · config, logging, security
│       ├── db/                      # planned · SQLAlchemy + Supabase
│       └── tests/                   # planned
│
├── packages/                        # shared workspace packages
│   ├── ui/                          # cross-app design tokens (optional)
│   ├── types/                       # shared TS contracts (zod schemas)
│   └── config/                      # eslint, tsconfig presets
│
├── infra/
│   ├── docker-compose.yml           # local dev (Postgres+pgvector, Redis)
│   ├── supabase/                    # migrations, seed
│   │   └── migrations/
│   └── temporal/                    # worker configs (Phase 4)
│
└── docs/
    ├── architecture.md
    ├── agents.md
    ├── brand-dna.md
    └── design-system.md
```

---

## 2. Phase-by-Phase Task Breakdown

### Phase 1 — MVP: Core App & UI  ✅ COMPLETE

**Goal:** A polished, Google-Health-style dashboard with auth and brand onboarding.

- [x] **1.1** Initialize monorepo (pnpm workspaces, root tooling).
- [x] **1.2** Scaffold `apps/web` (Next.js 15, TS, Tailwind, App Router).
- [x] **1.3** Configure `tailwind.config.ts` with MD3 color roles, soft-shadow utilities, large radii tokens.
- [x] **1.4** Build `globals.css` with CSS variables for `--surface`, `--surface-container`, `--primary`, `--shadow-soft-{sm,md,lg}`.
- [x] **1.5** Implement layout shells — `CenteredShell` (`max-w-5xl`) **and** `AppShell` (sidebar + `max-w-[1600px]` wide canvas) for productivity surfaces.
- [x] **1.6** Soft-UI primitives in place (`vital-card`, `kanban-card`, pastel `tag-*`, `nav-item`). Shadcn install deferred until needed.
- [x] **1.7** Build core "Vital Signs" components: `ProgressRing`, `Sparkline`, `VitalCard`.
- [ ] **1.8** Integrate Supabase Auth (email + OAuth). Protected route group `(app)`. → moves to Phase 2.
- [ ] **1.9** Onboarding wizard → captures Brand DNA fields. → moves to Phase 2 (uses new schema).
- [x] **1.10** Dashboard skeleton with mock data: Vital strip + AI Marketing Kanban (4 columns).
- [ ] **1.11** Zustand store for UI state; React Query client for server state. → Phase 2 (when wiring real data).
- [ ] **1.12** Deploy preview to Vercel. → after auth lands.

### Phase 2 — Database & AI Backend Foundation  🟡 IN PROGRESS

- [x] **2.1** Scaffold `apps/ai-engine/` (FastAPI + LangGraph deps, `agents/` folder, `requirements.txt`, `Dockerfile`, `.env.example`).
- [x] **2.2** Author Supabase schema in `supabase/migrations/0001_initial_schema.sql` — `profiles`, `brands`, `brand_dna` (with `vector(1536)`), `campaigns`, `kanban_tasks`. Enums + RLS + HNSW vector index + `match_brand_dna()` RPC included.
- [x] **2.3** Enable `pgvector` (schema does this on first migration run).
- [ ] **2.4** Apply migration to a Supabase project; capture URL + anon + service-role keys.
- [ ] **2.5** Integrate Supabase Auth in `apps/web` (email + OAuth). Protected route group `(app)`.
- [ ] **2.6** Onboarding wizard → writes a `brand` + initial `brand_dna` chunks.
- [ ] **2.7** Build RAG ingest pipeline in `apps/ai-engine`: chunk → embed (OpenAI `text-embedding-3-small`) → upsert into `brand_dna`.
- [ ] **2.8** Define `AgentState` TypedDict and LangGraph workflow skeleton in `apps/ai-engine`.
- [ ] **2.9** Implement Strategist → Marketer → Copywriter chain (text only first).
- [ ] **2.10** Wire `/api/v1/campaigns/generate` to persist generated `kanban_tasks` rows; stream events to the frontend.
- [ ] **2.11** Replace UI mock data in `apps/web/lib/mock/kanban.ts` with live Supabase reads via React Query.
- [x] **2.12** Dockerize `apps/ai-engine` for local + AWS ECS deployment (Dockerfile in place; ECS push deferred).

### Phase 3 — Creation & Human-in-the-Loop  (Weeks 7–9)

- [ ] **3.1** `ContentReview` page: card grid of pending AI proposals with Approve / Edit / Reject actions.
- [ ] **3.2** Reject flow opens a structured feedback modal (reason taxonomy + free-text).
- [ ] **3.3** Feedback events → ai-engine `/feedback` → update Brand DNA chunks + Marketing Gene weights.
- [ ] **3.4** Integrate image generation (e.g. fal.ai / Replicate / Stability) via Designer Agent.
- [ ] **3.5** Integrate HeyGen API in Video Creator Agent (avatar + voice).
- [ ] **3.6** Asset storage via Supabase Storage; signed URLs in UI.
- [ ] **3.7** Marketing Genes registry + scoring service (success ↑ weight, rejection ↓ weight).
- [ ] **3.8** Analyst Agent: pulls engagement metrics → recomputes gene scores nightly.

### Phase 4 — Automation & Publishing  (Weeks 10–12)

- [ ] **4.1** Choose orchestrator: **Inngest** (serverless-friendly) vs **Temporal** (self-hosted).
- [ ] **4.2** Implement long-running workflows: `generateCampaign`, `scheduledPublish`, `nightlyAnalysis`.
- [ ] **4.3** Activepieces self-host (Docker) for social/CRM connectors.
- [ ] **4.4** Publishing service: takes approved content → routes to correct Activepieces flow.
- [ ] **4.5** Growth Agent: A/B variant generation + auto-promotion of winners.
- [ ] **4.6** Observability: OpenTelemetry traces across Next.js, FastAPI, workflows.
- [ ] **4.7** Hardening: rate limits, RLS policies, audit log, SOC2-ready logging.

---

## 3. Cross-Cutting Concerns

- **Security:** Supabase RLS on every table; service-role key only inside ai-engine; secrets via Vercel/AWS SSM.
- **Type Safety:** Shared Zod schemas in `packages/types` → generated TS types + Pydantic models.
- **Design System:** Tokens live in `globals.css` and Tailwind config — never hardcode colors/shadows in components.
- **Testing:** Vitest + Playwright (web), Pytest + LangGraph tracing (ai-engine).
- **CI/CD:** GitHub Actions → Vercel (web), GHCR + ECS (ai-engine).

---

## 4. Immediate Next Actions

1. ✅ Create this `PLAN.md`.
2. ✅ Scaffold `apps/web` with Next.js 15 + Tailwind + Soft UI tokens.
3. ✅ Build the Sidebar + Wide-Canvas Dashboard with a 4-column AI Kanban board.
4. ✅ Author `supabase/migrations/0001_initial_schema.sql` (pgvector, RLS, RPC).
5. ✅ Scaffold `apps/ai-engine/` (FastAPI + LangGraph) with `agents/brand_strategist.py` placeholder.
6. ✅ Consolidate AI service — merged former root-level `ai-backend/` into `apps/ai-engine/` (single source of truth).
7. ⏭ Apply the migration to a real Supabase project and seed a demo brand + DNA.
8. ⏭ Wire Supabase Auth into `apps/web` (Phase 2.5).
9. ⏭ Implement OpenAI embeddings + RAG ingest in `apps/ai-engine` (Phase 2.7).
10. ⏭ Build the LangGraph Strategist → Copywriter chain (Phase 2.9).

## 5. Open Decisions

- ~~**`apps/ai-engine` vs `ai-backend/`**~~ ✅ Resolved: `apps/ai-engine/` is the canonical AI service. Root `ai-backend/` removed.
- **Workflow orchestrator** — Inngest (serverless) vs Temporal (self-hosted). Decision deferred to Phase 4.
