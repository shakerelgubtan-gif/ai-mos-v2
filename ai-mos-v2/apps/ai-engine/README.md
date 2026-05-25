# @ai-mos/ai-engine

FastAPI service hosting the AI-MOS multi-agent marketing brain (LangChain + LangGraph).
This is the **single, canonical AI service** for the project — lives inside the monorepo at `apps/ai-engine/`.

## Quickstart

```powershell
cd apps\ai-engine

# 1. Create & activate a virtual environment (Windows PowerShell)
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# 2. Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# 3. Configure environment
copy .env.example .env
# then edit .env with your real keys

# 4. Run the dev server
uvicorn main:app --reload --port 8000
```

Visit:

- API docs: http://localhost:8000/docs
- Health:   http://localhost:8000/health

## Run via Docker

```powershell
docker build -t ai-mos-engine apps\ai-engine
docker run --rm -p 8000:8000 --env-file apps\ai-engine\.env ai-mos-engine
```

## Layout

```
apps/ai-engine/
├── main.py              # FastAPI app + routes
├── requirements.txt
├── Dockerfile
├── .env.example
└── agents/              # LangGraph nodes (one per AI persona)
    ├── __init__.py
    └── brand_strategist.py
```

## Roadmap (within Phase 2 → Phase 3)

- [ ] Wire Supabase client (service-role) and pgvector RPC `match_brand_dna()`.
- [ ] Implement OpenAI embeddings pipeline (text-embedding-3-small).
- [ ] Build the LangGraph `AgentState` and the strategist → copywriter chain.
- [ ] Stream agent events back to the Next.js frontend (SSE).
- [ ] Persist generated artefacts as `kanban_tasks` rows.
