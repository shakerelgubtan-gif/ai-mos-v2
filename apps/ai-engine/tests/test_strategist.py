"""
Tests for BrandStrategistAgent.

We mock the OpenAI and Supabase clients so the suite runs offline and does
not require API keys or a live database.

Run with:
    cd apps/ai-engine
    pytest -v
"""
from __future__ import annotations

import json
from unittest.mock import MagicMock, patch

import pytest


# ----------------------------------------------------------------------
# Reusable mock builders
# ----------------------------------------------------------------------
def _build_mock_openai(dna_payload: dict | None = None) -> MagicMock:
    """Mock the OpenAI client with chat.completions + embeddings APIs."""
    client = MagicMock()

    payload = dna_payload or {
        "tone": {
            "voice": "warm, expert",
            "personality_traits": ["empathic", "precise"],
            "examples": ["We make complex things feel calm."],
        },
        "rules": {
            "dos": ["always cite real data"],
            "donts": ["never use hype"],
            "taboo_words": ["disrupt", "synergy"],
        },
        "visual_identity": {
            "colors": {"primary": "#0F766E", "secondary": "#1E293B", "accents": ["#A78BFA"]},
            "typography": {"heading": "Inter", "body": "Inter"},
            "imagery": "minimal photography with soft daylight",
        },
        "audience": "senior product leaders at B2B SaaS scale-ups",
        "narrative": "We are the calm engine for complex marketing.",
    }

    completion = MagicMock()
    completion.choices = [
        MagicMock(message=MagicMock(content=json.dumps(payload)))
    ]
    client.chat.completions.create.return_value = completion

    emb = MagicMock()
    emb.data = [MagicMock(embedding=[0.001] * 1536)]
    client.embeddings.create.return_value = emb

    return client


def _build_mock_supabase(inserted_id: str = "dna-uuid-123") -> MagicMock:
    """Mock the Supabase client's `.table().insert().execute()` chain."""
    client = MagicMock()
    insert_result = MagicMock()
    insert_result.data = [{"id": inserted_id, "brand_id": "brand-uuid-1"}]
    client.table.return_value.insert.return_value.execute.return_value = insert_result
    return client


# ----------------------------------------------------------------------
# Fixtures
# ----------------------------------------------------------------------
@pytest.fixture
def mock_openai():
    return _build_mock_openai()


@pytest.fixture
def mock_supabase():
    return _build_mock_supabase()


@pytest.fixture
def agent(mock_openai, mock_supabase):
    """Return a BrandStrategistAgent with mocked dependencies."""
    with (
        patch("agents.brand_strategist._openai_client", return_value=mock_openai),
        patch("agents.brand_strategist._supabase_client", return_value=mock_supabase),
    ):
        from agents.brand_strategist import BrandStrategistAgent
        yield BrandStrategistAgent()


# ----------------------------------------------------------------------
# 1. process_brief — LLM extraction
# ----------------------------------------------------------------------
def test_process_brief_returns_structured_dna(agent, mock_openai):
    dna = agent.process_brief(
        brief_text="A premium DTC coffee brand focused on traceable, single-origin beans.",
        brand_name="Acme Coffee",
        industry="DTC",
    )

    assert "tone" in dna and isinstance(dna["tone"], dict)
    assert "rules" in dna and isinstance(dna["rules"], dict)
    assert "visual_identity" in dna and isinstance(dna["visual_identity"], dict)

    # LLM was actually called once with JSON-mode response_format.
    mock_openai.chat.completions.create.assert_called_once()
    kwargs = mock_openai.chat.completions.create.call_args.kwargs
    assert kwargs["response_format"] == {"type": "json_object"}
    assert kwargs["model"] == "gpt-4o-mini"


def test_process_brief_rejects_short_input(agent):
    with pytest.raises(ValueError, match="brief_text"):
        agent.process_brief(brief_text="too short", brand_name="X")


def test_process_brief_propagates_invalid_json(mock_supabase):
    bad_client = MagicMock()
    bad_client.chat.completions.create.return_value = MagicMock(
        choices=[MagicMock(message=MagicMock(content="not-json"))]
    )

    with (
        patch("agents.brand_strategist._openai_client", return_value=bad_client),
        patch("agents.brand_strategist._supabase_client", return_value=mock_supabase),
    ):
        from agents.brand_strategist import BrandStrategistAgent
        agent = BrandStrategistAgent()
        with pytest.raises(RuntimeError, match="invalid JSON"):
            agent.process_brief(
                brief_text="something descriptive enough",
                brand_name="Acme",
            )


# ----------------------------------------------------------------------
# 2. embed — embedding contract
# ----------------------------------------------------------------------
def test_embed_returns_1536_vector(agent, mock_openai):
    vec = agent.embed("hello world")
    assert isinstance(vec, list)
    assert len(vec) == 1536
    mock_openai.embeddings.create.assert_called_once()
    kwargs = mock_openai.embeddings.create.call_args.kwargs
    assert kwargs["model"] == "text-embedding-3-small"


def test_embed_rejects_empty_text(agent):
    with pytest.raises(ValueError):
        agent.embed("   ")


# ----------------------------------------------------------------------
# 3. save_brand_dna — Supabase insert with embedding
# ----------------------------------------------------------------------
def test_save_brand_dna_inserts_row_with_embedding(agent, mock_supabase, mock_openai):
    dna_data = {
        "tone": {"voice": "warm"},
        "rules": {"dos": ["a"], "donts": ["b"], "taboo_words": []},
        "visual_identity": {"colors": {"primary": "#000"}},
    }

    row = agent.save_brand_dna(
        brand_id="brand-uuid-1",
        dna_data=dna_data,
        source_text="this is a brief about the brand",
    )

    # The agent embedded text and called Supabase exactly once.
    mock_openai.embeddings.create.assert_called_once()
    mock_supabase.table.assert_called_with("brand_dna")

    insert_call = mock_supabase.table.return_value.insert.call_args
    inserted_row = insert_call.args[0]

    # Structural columns come from dna_data.
    assert inserted_row["brand_id"] == "brand-uuid-1"
    assert inserted_row["tone"] == dna_data["tone"]
    assert inserted_row["rules"] == dna_data["rules"]
    assert inserted_row["visual_identity"] == dna_data["visual_identity"]

    # Embedding was attached as a 1536-d list of floats.
    assert isinstance(inserted_row["embedding"], list)
    assert len(inserted_row["embedding"]) == 1536

    # Source defaults to onboarding.
    assert inserted_row["source"] == "onboarding"
    assert inserted_row["weight"] == 1.0

    # Returned row mirrors what Supabase responded with.
    assert row["id"] == "dna-uuid-123"


# ----------------------------------------------------------------------
# 4. LangGraph end-to-end (.run)
# ----------------------------------------------------------------------
def test_run_executes_full_langgraph_workflow(agent, mock_openai, mock_supabase):
    final_state = agent.run(
        brand_id="brand-uuid-1",
        brand_name="Acme Coffee",
        industry="DTC",
        brief_text="A premium single-origin coffee brand for design-led homes.",
    )

    assert final_state.get("error") in (None, ""), final_state.get("error")
    assert "dna_data" in final_state and final_state["dna_data"]
    assert "tone" in final_state["dna_data"]
    assert final_state["dna_row"]["id"] == "dna-uuid-123"

    # Both nodes executed: 1 LLM call + 1 embedding call + 1 insert.
    assert mock_openai.chat.completions.create.call_count == 1
    assert mock_openai.embeddings.create.call_count == 1
    assert mock_supabase.table.return_value.insert.call_count == 1


def test_run_routes_llm_failure_into_state(mock_supabase):
    """If extract_dna raises, embed_and_save must short-circuit and the
    final state must surface the error string (no exception bubbling up)."""
    bad_openai = MagicMock()
    bad_openai.chat.completions.create.side_effect = RuntimeError("LLM down")

    with (
        patch("agents.brand_strategist._openai_client", return_value=bad_openai),
        patch("agents.brand_strategist._supabase_client", return_value=mock_supabase),
    ):
        from agents.brand_strategist import BrandStrategistAgent
        agent = BrandStrategistAgent()

        final_state = agent.run(
            brand_id="brand-uuid-1",
            brand_name="Acme",
            industry="SaaS",
            brief_text="A B2B SaaS for marketing teams.",
        )

    assert final_state.get("error", "").startswith("extract_dna:")
    # embed_and_save short-circuited, so Supabase was never touched.
    mock_supabase.table.return_value.insert.assert_not_called()
