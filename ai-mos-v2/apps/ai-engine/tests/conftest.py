"""
Pytest config — make the package import roots discoverable.

Allows tests run as `pytest` from `apps/ai-engine/` to import
`agents.brand_strategist` without needing a wider package install.
"""
from __future__ import annotations

import os
import sys
from pathlib import Path

# Ensure `apps/ai-engine` is on sys.path so `from agents.* import ...` works.
ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

# Provide harmless defaults so module-level env reads inside agents don't fail
# when pytest collects test files. Real values come from mocks in the tests.
os.environ.setdefault("OPENAI_API_KEY", "test-openai-key")
os.environ.setdefault("SUPABASE_URL", "https://test.supabase.co")
os.environ.setdefault("SUPABASE_KEY", "test-supabase-key")
