"""
AI-MOS v2.0 · ai-engine entrypoint
====================================

FastAPI service that exposes the multi-agent marketing brain (LangGraph).

Phase 2 (current):
    - /health                          basic liveness probe
    - POST /api/v1/brands/onboard      runs Brand Strategist Agent end-to-end
    - POST /api/v1/campaigns/generate  stub for Phase 3
"""
from __future__ import annotations

import logging
import os
import re
import traceback
from contextlib import asynccontextmanager
from typing import Any, Literal

# Load .env BEFORE any module that reads os.environ at import time.
from dotenv import load_dotenv

load_dotenv()

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from agents.brand_strategist import BrandStrategistAgent, _supabase_client
from auth import CurrentUser, CurrentUserDep


logging.basicConfig(level=logging.INFO, format="%(asctime)s · %(levelname)s · %(message)s")
logger = logging.getLogger("ai-engine")


# ---------------------------------------------------------------------------
# App lifecycle
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("[ai-engine] startup — agents idle")
    yield
    logger.info("[ai-engine] shutdown")


app = FastAPI(
    title="AI-MOS · ai-engine",
    description="Multi-agent marketing brain (FastAPI + LangGraph + LangChain).",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Global exception handler — logs tracebacks for all unhandled 500s
# ---------------------------------------------------------------------------
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error("Unhandled exception at %s %s:\n%s", request.method, request.url, traceback.format_exc())
    raise HTTPException(status_code=500, detail="Internal server error") from exc


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------
AgentName = Literal[
    "brand_strategist",
    "marketing_expert",
    "copywriter",
    "visual_designer",
    "video_creator",
    "analyst",
    "growth",
]


class HealthResponse(BaseModel):
    status: str
    version: str
    agents: list[AgentName]


class OnboardBrandRequest(BaseModel):
    brand_name: str = Field(..., min_length=2, max_length=120)
    industry: str | None = Field(None, max_length=120)
    website: str | None = Field(None, max_length=500)
    brief_text: str = Field(..., min_length=10, description="Free-form brand brief")


class OnboardBrandResponse(BaseModel):
    ok: bool
    brand_id: str
    dna_id: str
    dna: dict[str, Any]


class BrandRow(BaseModel):
    id: str
    name: str
    industry: str | None = None
    website: str | None = None
    logo_url: str | None = None
    description: str | None = None
    created_at: str


class BrandDNARow(BaseModel):
    id: str
    brand_id: str
    tone: dict[str, Any]
    rules: dict[str, Any]
    visual_identity: dict[str, Any]
    content: str | None = None
    source: str
    weight: float
    created_at: str


class BrandDetailResponse(BaseModel):
    brand: BrandRow
    dna: BrandDNARow | None = None


class RegenerateDnaRequest(BaseModel):
    brief_text: str | None = Field(
        None,
        description="Optional updated brief. If omitted, falls back to brand.description.",
    )


class GenerateCampaignRequest(BaseModel):
    brand_id: str = Field(..., description="Supabase brands.id (uuid)")
    goal: str = Field(..., min_length=4)
    channel: str = Field("instagram")


class GenerateCampaignResponse(BaseModel):
    run_id: str
    brand_id: str
    channel: str
    status: Literal["queued", "running", "completed", "failed"]
    agents_planned: list[AgentName]


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
_SLUG_RE = re.compile(r"[^a-z0-9]+")


def _slugify(name: str) -> str:
    """Generate a URL-safe slug from a brand name."""
    slug = _SLUG_RE.sub("-", name.lower()).strip("-")
    return slug[:60] or "brand"


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.get("/health", response_model=HealthResponse, tags=["meta"])
async def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        version="0.1.0",
        agents=[
            "brand_strategist",
            "marketing_expert",
            "copywriter",
            "visual_designer",
            "video_creator",
            "analyst",
            "growth",
        ],
    )


@app.post(
    "/api/v1/brands/onboard",
    response_model=OnboardBrandResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["brands"],
)
async def onboard_brand(
    req: OnboardBrandRequest,
    user: CurrentUser = CurrentUserDep,
) -> OnboardBrandResponse:
    """
    End-to-end brand onboarding:
        1. Insert a row into `brands` (linked to owner profile).
        2. Run Brand Strategist Agent to extract structured DNA from brief.
        3. Embed DNA + persist into `brand_dna` (with pgvector embedding).

    Returns the new brand_id, dna_id, and the structured DNA object so the
    frontend can immediately preview it on the onboarding success screen.
    """
    owner_id = user.id

    try:
        agent = BrandStrategistAgent()
    except RuntimeError as exc:
        # Missing env vars (OPENAI_API_KEY / SUPABASE_URL / SUPABASE_KEY).
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    # 1. Create the brand row.
    db = _supabase_client()
    brand_payload = {
        "owner_id": owner_id,
        "name": req.brand_name,
        "slug": _slugify(req.brand_name),
        "industry": req.industry,
        "website": req.website,
        # Persist the original brief on the brand row so we can re-feed it
        # to the strategist later (Regenerate DNA flow).
        "description": req.brief_text,
    }
    try:
        brand_res = db.table("brands").insert(brand_payload).execute()
    except Exception as exc:  # supabase raises APIError subclasses
        logger.exception("Failed to insert brand")
        raise HTTPException(status_code=500, detail=f"brand insert failed: {exc}") from exc

    if not brand_res.data:
        raise HTTPException(status_code=500, detail="brand insert returned no data")

    brand_id = brand_res.data[0]["id"]
    logger.info("Onboard · brand created id=%s name=%s", brand_id, req.brand_name)

    # 2 + 3. Run the LangGraph workflow (extract_dna → embed_and_save).
    final_state = agent.run(
        brand_id=brand_id,
        brand_name=req.brand_name,
        industry=req.industry,
        brief_text=req.brief_text,
    )

    if final_state.get("error"):
        # Best-effort cleanup: remove the orphan brand row so we don't leak.
        try:
            db.table("brands").delete().eq("id", brand_id).execute()
        except Exception:
            logger.exception("Cleanup of orphan brand %s failed", brand_id)
        logger.error("Agent run failed: %s", final_state["error"])
        raise HTTPException(status_code=502, detail=final_state["error"])

    return OnboardBrandResponse(
        ok=True,
        brand_id=brand_id,
        dna_id=final_state["dna_row"]["id"],
        dna=final_state["dna_data"],
    )


def _fetch_brand_with_dna(brand_id: str, user: CurrentUser) -> BrandDetailResponse:
    """Shared helper for GET and the regenerate endpoint. Enforces ownership."""
    db = _supabase_client()
    brand_res = db.table("brands").select("*").eq("id", brand_id).limit(1).execute()
    if not brand_res.data:
        raise HTTPException(status_code=404, detail="Brand not found")

    brand = brand_res.data[0]
    if brand.get("owner_id") != user.id:
        raise HTTPException(status_code=403, detail="Not your brand")

    dna_res = (
        db.table("brand_dna")
        .select("id, brand_id, tone, rules, visual_identity, content, source, weight, created_at")
        .eq("brand_id", brand_id)
        .order("created_at", desc=True)
        .limit(1)
        .execute()
    )
    dna_row = dna_res.data[0] if dna_res.data else None
    return BrandDetailResponse(brand=brand, dna=dna_row)


@app.get(
    "/api/v1/brands/{brand_id}",
    response_model=BrandDetailResponse,
    tags=["brands"],
)
async def get_brand(
    brand_id: str, user: CurrentUser = CurrentUserDep
) -> BrandDetailResponse:
    """Return a brand row plus its most recent DNA chunk."""
    return _fetch_brand_with_dna(brand_id, user)

# --- أضف الكود الجديد هنا ---
@app.get("/api/v1/brands/{brand_id}/report", tags=["brands"])
async def get_brand_report(
    brand_id: str, 
    user: CurrentUser = CurrentUserDep
):
    # 1. جلب البيانات باستخدام الهيلبر الموجود أصلاً
    brand_response = _fetch_brand_with_dna(brand_id, user)
    
    # 2. جلب الحملات والمهام ذات الصلة من Supabase
    db = _supabase_client()
    campaigns = db.table("campaigns").select("*").eq("brand_id", brand_id).execute()
    
    # 3. صياغة التقرير
    report = {
        "brand_name": brand_response.brand["name"],
        "dna_summary": brand_response.dna.tone if brand_response.dna else {},
        "campaign_stats": {
            "total_campaigns": len(campaigns.data),
            "details": campaigns.data
        },
        "generated_at": datetime.utcnow().isoformat()
    }
    return report
# ----------------------------

@app.post(
    "/api/v1/brands/{brand_id}/dna/regenerate",
    response_model=BrandDetailResponse,
    tags=["brands"],
)
async def regenerate_brand_dna(
    brand_id: str,
    req: RegenerateDnaRequest,
    user: CurrentUser = CurrentUserDep,
) -> BrandDetailResponse:
    """
    Re-run the Brand Strategist on a fresh (or unchanged) brief and append a
    new DNA chunk. The dashboard always reads the latest chunk, so this
    effectively swaps the displayed DNA without losing prior history.
    """
    db = _supabase_client()
    brand_res = db.table("brands").select("*").eq("id", brand_id).limit(1).execute()
    if not brand_res.data:
        raise HTTPException(status_code=404, detail="Brand not found")
    brand = brand_res.data[0]
    if brand.get("owner_id") != user.id:
        raise HTTPException(status_code=403, detail="Not your brand")

    # Decide which brief text to feed the agent.
    brief = (req.brief_text or "").strip() or (brand.get("description") or "").strip()
    if len(brief) < 10:
        raise HTTPException(
            status_code=422,
            detail=(
                "No brief available. Either pass `brief_text` in the body or ensure "
                "the brand was created with a brief that's stored on description."
            ),
        )

    # Persist updated brief on the brand if the user supplied a new one.
    if req.brief_text and req.brief_text.strip() != (brand.get("description") or "").strip():
        try:
            db.table("brands").update({"description": req.brief_text.strip()}).eq("id", brand_id).execute()
        except Exception:
            logger.exception("Failed to update brand.description on regenerate")

    try:
        agent = BrandStrategistAgent()
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    final_state = agent.run(
        brand_id=brand_id,
        brand_name=brand["name"],
        industry=brand.get("industry"),
        brief_text=brief,
    )

    if final_state.get("error"):
        logger.error("Regenerate DNA failed: %s", final_state["error"])
        raise HTTPException(status_code=502, detail=final_state["error"])

    return _fetch_brand_with_dna(brand_id, user)


@app.post(
    "/api/v1/campaigns/generate",
    response_model=GenerateCampaignResponse,
    tags=["campaigns"],
)
async def generate_campaign(
    req: GenerateCampaignRequest,
    user: CurrentUser = CurrentUserDep,
) -> GenerateCampaignResponse:
    """
    Phase 3 (planned): wire to a LangGraph workflow that fans out to the
    relevant agents, pulls Brand DNA via `match_brand_dna()` RPC, and
    persists `kanban_tasks`. For now returns a deterministic stub.
    Enforces brand ownership before proceeding.
    """
    if not req.brand_id:
        raise HTTPException(status_code=400, detail="brand_id is required")

    # Ownership check
    db = _supabase_client()
    brand_res = db.table("brands").select("owner_id").eq("id", req.brand_id).limit(1).execute()
    if not brand_res.data:
        raise HTTPException(status_code=404, detail="Brand not found")
    if brand_res.data[0].get("owner_id") != user.id:
        raise HTTPException(status_code=403, detail="Not your brand")

    return GenerateCampaignResponse(
        run_id="stub-run-0001",
        brand_id=req.brand_id,
        channel=req.channel,
        status="queued",
        agents_planned=["brand_strategist", "copywriter", "visual_designer"],
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", "8000")),
        reload=True,
    )
