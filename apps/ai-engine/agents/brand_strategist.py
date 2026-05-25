"""
Brand Strategist Agent  (Phase 2 — LangGraph edition)
=====================================================

A small, deterministic two-node LangGraph workflow:

    [extract_dna]  →  [embed_and_save]  →  END

Public surface:

    agent = BrandStrategistAgent()

    # Direct primitives (used by tests & by other agents in Phase 3+)
    dna_data = agent.process_brief(brief_text, brand_name, industry)
    embedding = agent.embed("some text")
    row = agent.save_brand_dna(brand_id, dna_data, source_text=brief_text)

    # Full LangGraph run (used by the /onboard endpoint)
    final_state = agent.run(brand_id, brand_name, industry, brief_text)

Phase 3 will extend this graph with conditional edges to fan out into the
Marketing Expert, Copywriter, and Designer agents.
"""
from __future__ import annotations

import json
import logging
import os
from functools import lru_cache
from typing import Any, TypedDict

from langgraph.graph import END, StateGraph
from openai import OpenAI
from supabase import Client, create_client

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Prompt
# ---------------------------------------------------------------------------
SYSTEM_PROMPT = """You are a senior brand strategist for an AI marketing OS.
Given a free-form brief about a brand, extract a structured "Brand DNA" in
strict, valid JSON. Output ONLY the JSON object — no prose, no markdown
fences.

Use this exact schema:

{
  "tone": {
    "voice": "string — short label, e.g., 'warm, expert, witty'",
    "personality_traits": ["trait1", "trait2", "..."],
    "examples": ["one short sentence written in this tone", "..."]
  },
  "rules": {
    "dos":   ["short imperative, e.g., 'always cite real data'"],
    "donts": ["short imperative, e.g., 'never use sarcasm'"],
    "taboo_words": ["word", "phrase"]
  },
  "visual_identity": {
    "colors": {
      "primary":   "#hex",
      "secondary": "#hex",
      "accents":   ["#hex", "#hex"]
    },
    "typography": {
      "heading": "Font family",
      "body":    "Font family"
    },
    "imagery": "one sentence describing photography / illustration style"
  },
  "audience": "one sentence describing the target audience",
  "narrative": "2-3 sentence brand narrative summary"
}

If a field cannot be inferred from the brief, infer a sensible default
consistent with the rest. Be specific. Never leave arrays empty."""


# ---------------------------------------------------------------------------
# Lazy clients (read env at first call so .env can be loaded by main.py first)
# ---------------------------------------------------------------------------
@lru_cache(maxsize=1)
def _openai_client() -> OpenAI:
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError(
            "OPENAI_API_KEY is not set — add it to apps/ai-engine/.env"
        )
    return OpenAI(api_key=api_key)


@lru_cache(maxsize=1)
def _supabase_client() -> Client:
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_KEY")
    if not url or not key:
        raise RuntimeError(
            "SUPABASE_URL and SUPABASE_KEY must be set "
            "(use the service-role key for the backend)"
        )
    return create_client(url, key)


# ---------------------------------------------------------------------------
# LangGraph state
# ---------------------------------------------------------------------------
class StrategistState(TypedDict, total=False):
    """Shared state passed between graph nodes."""
    # Inputs
    brand_id: str
    brand_name: str
    industry: str | None
    brief_text: str
    # Computed
    dna_data: dict[str, Any]
    dna_row: dict[str, Any]
    error: str | None


# ---------------------------------------------------------------------------
# Agent
# ---------------------------------------------------------------------------
class BrandStrategistAgent:
    """
    LangGraph-powered Brand Strategist.

    The graph has two sequential nodes:

        1. ``extract_dna``      — calls OpenAI in JSON mode to derive
                                   structured Brand DNA from a free-form brief.
        2. ``embed_and_save``   — embeds the DNA via text-embedding-3-small
                                   and persists the row into ``brand_dna``.
    """

    LLM_MODEL = "gpt-4o-mini"
    EMBEDDING_MODEL = "text-embedding-3-small"
    EMBEDDING_DIM = 1536  # matches `vector(1536)` column in brand_dna

    def __init__(
        self,
        llm_model: str | None = None,
        embedding_model: str | None = None,
    ) -> None:
        self.llm_model = llm_model or self.LLM_MODEL
        self.embedding_model = embedding_model or self.EMBEDDING_MODEL
        self.openai = _openai_client()
        self.db = _supabase_client()
        self.graph = self._build_graph()

    # =====================================================================
    # LangGraph plumbing
    # =====================================================================
    def _build_graph(self):
        """Compile a 2-node StateGraph: extract_dna → embed_and_save → END."""
        workflow = StateGraph(StrategistState)
        workflow.add_node("extract_dna", self._node_extract_dna)
        workflow.add_node("embed_and_save", self._node_embed_and_save)
        workflow.set_entry_point("extract_dna")
        workflow.add_edge("extract_dna", "embed_and_save")
        workflow.add_edge("embed_and_save", END)
        return workflow.compile()

    def _node_extract_dna(self, state: StrategistState) -> dict[str, Any]:
        """Node 1 — brief → structured DNA via LLM."""
        try:
            dna_data = self.process_brief(
                brief_text=state["brief_text"],
                brand_name=state["brand_name"],
                industry=state.get("industry"),
            )
            return {"dna_data": dna_data, "error": None}
        except Exception as exc:  # noqa: BLE001 — we want any failure routed to state
            logger.exception("extract_dna node failed")
            return {"error": f"extract_dna: {exc}"}

    def _node_embed_and_save(self, state: StrategistState) -> dict[str, Any]:
        """Node 2 — embed DNA + persist row into brand_dna."""
        if state.get("error"):
            # Skip persistence if the previous node already failed.
            return {}
        try:
            dna_row = self.save_brand_dna(
                brand_id=state["brand_id"],
                dna_data=state["dna_data"],
                source_text=state["brief_text"],
                source="onboarding",
            )
            return {"dna_row": dna_row, "error": None}
        except Exception as exc:  # noqa: BLE001
            logger.exception("embed_and_save node failed")
            return {"error": f"embed_and_save: {exc}"}

    def run(
        self,
        brand_id: str,
        brand_name: str,
        industry: str | None,
        brief_text: str,
    ) -> StrategistState:
        """Invoke the compiled LangGraph workflow end-to-end."""
        initial: StrategistState = {
            "brand_id": brand_id,
            "brand_name": brand_name,
            "industry": industry,
            "brief_text": brief_text,
            "dna_data": {},
            "dna_row": {},
            "error": None,
        }
        return self.graph.invoke(initial)

    # =====================================================================
    # Primitives (also used directly by tests + future agents)
    # =====================================================================
    def process_brief(
        self,
        brief_text: str,
        brand_name: str,
        industry: str | None = None,
    ) -> dict[str, Any]:
        """Use OpenAI chat completion (JSON mode) to extract Brand DNA."""
        if not brief_text or len(brief_text.strip()) < 10:
            raise ValueError("brief_text must be at least 10 characters")
        if not brand_name:
            raise ValueError("brand_name is required")

        user_message = (
            f"Brand name: {brand_name}\n"
            f"Industry: {industry or 'unspecified'}\n\n"
            f"Brief:\n{brief_text.strip()}"
        )

        logger.info("BrandStrategist · LLM (%s) for brand %s", self.llm_model, brand_name)
        completion = self.openai.chat.completions.create(
            model=self.llm_model,
            response_format={"type": "json_object"},
            temperature=0.4,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_message},
            ],
        )

        raw = completion.choices[0].message.content or "{}"
        try:
            data: dict[str, Any] = json.loads(raw)
        except json.JSONDecodeError as exc:
            raise RuntimeError(f"LLM returned invalid JSON: {exc}") from exc

        # Soft validation — guarantee structural keys exist.
        for key in ("tone", "rules", "visual_identity"):
            data.setdefault(key, {})
        return data

    def embed(self, text: str) -> list[float]:
        """Generate a 1536-d vector via OpenAI text-embedding-3-small."""
        if not text or not text.strip():
            raise ValueError("Cannot embed empty text")

        result = self.openai.embeddings.create(
            model=self.embedding_model,
            input=text,
        )
        embedding = result.data[0].embedding
        if len(embedding) != self.EMBEDDING_DIM:
            raise RuntimeError(
                f"Embedding dim mismatch: got {len(embedding)}, "
                f"expected {self.EMBEDDING_DIM}"
            )
        return embedding

    def save_brand_dna(
        self,
        brand_id: str,
        dna_data: dict[str, Any],
        source_text: str = "",
        source: str = "onboarding",
        weight: float = 1.0,
    ) -> dict[str, Any]:
        """Persist a `brand_dna` row with structured columns + pgvector embedding."""
        if not brand_id:
            raise ValueError("brand_id is required")

        embed_text = self._build_embed_text(dna_data, source_text)
        embedding = self.embed(embed_text)

        row = {
            "brand_id": brand_id,
            "tone": dna_data.get("tone", {}),
            "rules": dna_data.get("rules", {}),
            "visual_identity": dna_data.get("visual_identity", {}),
            "content": embed_text,
            "embedding": embedding,
            "source": source,
            "weight": weight,
        }

        logger.info("BrandStrategist · inserting brand_dna for brand %s", brand_id)
        result = self.db.table("brand_dna").insert(row).execute()
        if not result.data:
            raise RuntimeError(f"Failed to insert brand_dna: {result}")
        return result.data[0]

    @staticmethod
    def _build_embed_text(dna_data: dict[str, Any], source_text: str) -> str:
        """
        Compose a single text block to embed: original brief (if any) plus
        a JSON dump of the structured DNA — gives the embedding both the
        user's words and the model's interpretation.
        """
        parts: list[str] = []
        if source_text and source_text.strip():
            parts.append(source_text.strip())
        parts.append(json.dumps(dna_data, ensure_ascii=False))
        return "\n\n".join(parts)


# ---------------------------------------------------------------------------
# LangGraph node factory — used by the master campaign workflow in Phase 3.
# ---------------------------------------------------------------------------
def build_node():  # pragma: no cover
    """Return the compiled BrandStrategist workflow as a sub-graph node."""
    return BrandStrategistAgent().graph
