/**
 * Typed fetchers for brand + Brand DNA endpoints exposed by ai-engine.
 */

import { authFetch, parseApiError } from "./fetcher";

const AI_ENGINE_URL =
  process.env.NEXT_PUBLIC_AI_ENGINE_URL ?? "http://localhost:8000";

// ---------------------------------------------------------------------------
// Types — shaped to match `BrandRow` and `BrandDNARow` in apps/ai-engine.
// ---------------------------------------------------------------------------
export interface Brand {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
  logo_url: string | null;
  description: string | null;
  created_at: string;
}

export interface BrandTone {
  voice?: string;
  personality_traits?: string[];
  examples?: string[];
  [k: string]: unknown;
}

export interface BrandRules {
  dos?: string[];
  donts?: string[];
  taboo_words?: string[];
  [k: string]: unknown;
}

export interface BrandVisualIdentity {
  colors?: {
    primary?: string;
    secondary?: string;
    accents?: string[];
  };
  typography?: {
    heading?: string;
    body?: string;
  };
  imagery?: string;
  [k: string]: unknown;
}

export interface BrandDNARow {
  id: string;
  brand_id: string;
  tone: BrandTone;
  rules: BrandRules;
  visual_identity: BrandVisualIdentity;
  content: string | null;
  source: string;
  weight: number;
  created_at: string;
}

export interface BrandDetailResponse {
  brand: Brand;
  dna: BrandDNARow | null;
}

// ---------------------------------------------------------------------------
// Fetchers
// ---------------------------------------------------------------------------
export async function getBrand(brandId: string): Promise<BrandDetailResponse> {
  const res = await authFetch(`${AI_ENGINE_URL}/api/v1/brands/${brandId}`, {
    cache: "no-store",
  });
  if (!res.ok) throw await parseApiError(res, "Failed to fetch brand");
  return res.json() as Promise<BrandDetailResponse>;
}

export async function regenerateDna(
  brandId: string,
  briefText?: string
): Promise<BrandDetailResponse> {
  const res = await authFetch(
    `${AI_ENGINE_URL}/api/v1/brands/${brandId}/dna/regenerate`,
    {
      method: "POST",
      body: JSON.stringify({ brief_text: briefText ?? null }),
      cache: "no-store",
    }
  );
  if (!res.ok) throw await parseApiError(res, "Regenerate failed");
  return res.json() as Promise<BrandDetailResponse>;
}
