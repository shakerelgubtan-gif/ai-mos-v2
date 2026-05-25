"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getBrand,
  regenerateDna,
  type BrandDetailResponse,
} from "@/lib/api/brand";

const brandKey = (id: string) => ["brand", id] as const;

/**
 * Read hook: fetches the brand row + its latest DNA chunk.
 */
export function useBrandDNA(brandId: string) {
  return useQuery<BrandDetailResponse, Error>({
    queryKey: brandKey(brandId),
    queryFn: () => getBrand(brandId),
    enabled: Boolean(brandId),
  });
}

/**
 * Mutation hook: triggers a fresh strategist run and updates the cached
 * brand detail with the new DNA.
 */
export function useRegenerateDna(brandId: string) {
  const qc = useQueryClient();
  return useMutation<BrandDetailResponse, Error, string | undefined>({
    mutationFn: (briefText) => regenerateDna(brandId, briefText),
    onSuccess: (data) => {
      qc.setQueryData(brandKey(brandId), data);
    },
  });
}
