/**
 * Typed fetcher for the FastAPI ai-engine onboarding endpoint.
 *
 * The base URL defaults to http://localhost:8000 in development and is
 * overridable via NEXT_PUBLIC_AI_ENGINE_URL.
 */

import { authFetch, parseApiError } from "./fetcher";

export interface OnboardBrandRequest {
  brand_name: string;
  industry?: string;
  website?: string;
  brief_text: string;
}

export interface BrandDNA {
  tone: Record<string, unknown>;
  rules: Record<string, unknown>;
  visual_identity: Record<string, unknown>;
  audience?: string;
  narrative?: string;
}

export interface OnboardBrandResponse {
  ok: true;
  brand_id: string;
  dna_id: string;
  dna: BrandDNA;
}

const AI_ENGINE_URL =
  process.env.NEXT_PUBLIC_AI_ENGINE_URL ?? "http://localhost:8000";

export async function onboardBrand(
  body: OnboardBrandRequest
): Promise<OnboardBrandResponse> {
  const res = await authFetch(`${AI_ENGINE_URL}/api/v1/brands/onboard`, {
    method: "POST",
    body: JSON.stringify(body),
  });

  if (!res.ok) throw await parseApiError(res, "Onboard failed");
  return res.json() as Promise<OnboardBrandResponse>;
}
