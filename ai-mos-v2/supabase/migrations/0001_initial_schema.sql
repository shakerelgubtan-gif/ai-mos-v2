-- =============================================================================
-- AI-MOS v2.0 · 0001_initial_schema
-- Phase 2 · Database foundation
--
-- Provides:
--   • profiles               (extension of Supabase auth.users)
--   • brands                 (one user → many brands)
--   • brand_dna              (the soul of the system + pgvector embeddings)
--   • campaigns              (marketing initiatives per brand)
--   • kanban_tasks           (the live AI content pipeline)
--
-- Plus: enums, indexes, updated_at trigger, and Row-Level-Security policies.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 0. Extensions
-- -----------------------------------------------------------------------------
create extension if not exists "pgcrypto";   -- gen_random_uuid()
create extension if not exists "vector";     -- pgvector for semantic search
create extension if not exists "pg_trgm";    -- fuzzy text search

-- -----------------------------------------------------------------------------
-- 1. Generic helpers
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =============================================================================
-- 2. PROFILES — extends auth.users
-- =============================================================================
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text unique not null,
  full_name     text,
  avatar_url    text,
  plan          text not null default 'free' check (plan in ('free', 'pro', 'team', 'enterprise')),
  onboarded_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile when a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- 3. BRANDS — one user → many brands
-- =============================================================================
create table if not exists public.brands (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references public.profiles (id) on delete cascade,
  name         text not null,
  slug         text unique,
  industry     text,
  website      text,
  logo_url     text,
  description  text,
  metadata     jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists brands_owner_id_idx on public.brands (owner_id);
create index if not exists brands_name_trgm_idx on public.brands using gin (name gin_trgm_ops);

create trigger brands_set_updated_at
  before update on public.brands
  for each row execute function public.set_updated_at();

-- =============================================================================
-- 4. BRAND_DNA — the soul of the system
--    Each row is one DNA "chunk" with structured guidelines + a vector embedding
--    so we can do semantic similarity search via pgvector (HNSW).
-- =============================================================================
create type public.dna_source as enum ('onboarding', 'feedback', 'document', 'url', 'manual');

create table if not exists public.brand_dna (
  id                uuid primary key default gen_random_uuid(),
  brand_id          uuid not null references public.brands (id) on delete cascade,

  -- Structured DNA fields
  tone              jsonb not null default '{}'::jsonb,   -- voice, traits, examples
  rules             jsonb not null default '{}'::jsonb,   -- do's, don'ts, taboo words
  visual_identity   jsonb not null default '{}'::jsonb,   -- colors, fonts, logo guidelines

  -- Free-form authoring chunk (what gets embedded)
  content           text,
  embedding         vector(1536),                          -- OpenAI text-embedding-3-small

  -- Marketing Genes (Reinforcement Learning weight, default neutral)
  weight            real not null default 1.0 check (weight >= 0 and weight <= 5),

  -- Provenance
  source            public.dna_source not null default 'onboarding',
  source_ref        text,                                  -- url / doc id / feedback id

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists brand_dna_brand_id_idx on public.brand_dna (brand_id);
-- HNSW vector index (cosine distance) — fast ANN search on embeddings.
create index if not exists brand_dna_embedding_idx
  on public.brand_dna using hnsw (embedding vector_cosine_ops);

create trigger brand_dna_set_updated_at
  before update on public.brand_dna
  for each row execute function public.set_updated_at();

-- Helper RPC — semantic search over a brand's DNA chunks.
create or replace function public.match_brand_dna(
  p_brand_id uuid,
  p_embedding vector(1536),
  p_match_count int default 6,
  p_min_similarity float default 0.0
)
returns table (
  id          uuid,
  content     text,
  similarity  float,
  weight      real
)
language plpgsql stable as $$
begin
  return query
  select
    d.id,
    d.content,
    1 - (d.embedding <=> p_embedding) as similarity,
    d.weight
  from public.brand_dna d
  where d.brand_id = p_brand_id
    and d.embedding is not null
    and 1 - (d.embedding <=> p_embedding) >= p_min_similarity
  order by d.embedding <=> p_embedding
  limit p_match_count;
end;
$$;

-- =============================================================================
-- 5. CAMPAIGNS
-- =============================================================================
create type public.campaign_status as enum ('draft', 'active', 'paused', 'completed', 'archived');
create type public.campaign_type   as enum ('awareness', 'sales', 'launch', 'engagement', 'lead_gen', 'retention');

create table if not exists public.campaigns (
  id           uuid primary key default gen_random_uuid(),
  brand_id     uuid not null references public.brands (id) on delete cascade,
  name         text not null,
  type         public.campaign_type   not null default 'awareness',
  status       public.campaign_status not null default 'draft',
  goal         text,
  start_date   date,
  end_date     date,
  budget       numeric(12, 2),
  metadata     jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists campaigns_brand_id_idx on public.campaigns (brand_id);
create index if not exists campaigns_status_idx   on public.campaigns (status);

create trigger campaigns_set_updated_at
  before update on public.campaigns
  for each row execute function public.set_updated_at();

-- =============================================================================
-- 6. KANBAN_TASKS — replaces UI placeholders, becomes the source of truth
-- =============================================================================
create type public.task_status as enum ('todo', 'in_progress', 'review', 'done');
create type public.ai_agent    as enum (
  'brand_strategist',
  'marketing_expert',
  'copywriter',
  'visual_designer',
  'video_creator',
  'analyst',
  'growth'
);

create table if not exists public.kanban_tasks (
  id              uuid primary key default gen_random_uuid(),
  campaign_id     uuid not null references public.campaigns (id) on delete cascade,
  brand_id        uuid not null references public.brands     (id) on delete cascade,

  title           text not null,
  description     text,
  status          public.task_status not null default 'todo',
  agent_assigned  public.ai_agent,

  -- The actual generated artefact lives here:
  --   { "type": "caption", "text": "...", "variants": [...], "assets": [...] }
  content         jsonb not null default '{}'::jsonb,

  channel         text,             -- 'instagram' | 'linkedin' | 'tiktok' | 'email' | ...
  position        integer not null default 0,
  progress        integer not null default 0 check (progress between 0 and 100),

  due_date        timestamptz,
  approved_by     uuid references public.profiles (id),
  approved_at     timestamptz,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists kanban_tasks_campaign_id_idx on public.kanban_tasks (campaign_id);
create index if not exists kanban_tasks_brand_id_idx    on public.kanban_tasks (brand_id);
create index if not exists kanban_tasks_status_idx      on public.kanban_tasks (status);
create index if not exists kanban_tasks_agent_idx       on public.kanban_tasks (agent_assigned);

create trigger kanban_tasks_set_updated_at
  before update on public.kanban_tasks
  for each row execute function public.set_updated_at();

-- =============================================================================
-- 7. ROW-LEVEL SECURITY
--    Multi-tenant isolation: a user can only access data for brands they own.
-- =============================================================================
alter table public.profiles     enable row level security;
alter table public.brands       enable row level security;
alter table public.brand_dna    enable row level security;
alter table public.campaigns    enable row level security;
alter table public.kanban_tasks enable row level security;

-- profiles
create policy "profiles_self_select" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_self_update" on public.profiles
  for update using (auth.uid() = id);

-- brands
create policy "brands_owner_all" on public.brands
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- brand_dna (joined-through ownership)
create policy "brand_dna_owner_all" on public.brand_dna
  for all using (
    exists (
      select 1 from public.brands b
      where b.id = brand_dna.brand_id and b.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.brands b
      where b.id = brand_dna.brand_id and b.owner_id = auth.uid()
    )
  );

-- campaigns
create policy "campaigns_owner_all" on public.campaigns
  for all using (
    exists (
      select 1 from public.brands b
      where b.id = campaigns.brand_id and b.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.brands b
      where b.id = campaigns.brand_id and b.owner_id = auth.uid()
    )
  );

-- kanban_tasks
create policy "kanban_tasks_owner_all" on public.kanban_tasks
  for all using (
    exists (
      select 1 from public.brands b
      where b.id = kanban_tasks.brand_id and b.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.brands b
      where b.id = kanban_tasks.brand_id and b.owner_id = auth.uid()
    )
  );
